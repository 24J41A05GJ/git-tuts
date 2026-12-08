const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const GroupBuy = require('../models/GroupBuy');
const { generateInvoicePDF } = require('../utils/pdfInvoice');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      couponCode,
      redeemPoints,
      groupBuyId,
      affiliateRef,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    // Verify stock and calculate subtotal
    let subtotal = 0;
    const items = [];

    let groupBuyObj = null;
    if (groupBuyId) {
      groupBuyObj = await GroupBuy.findById(groupBuyId);
    }

    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }

      if (dbProduct.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for product: ${item.name}` });
      }

      // Apply Stock-based Dynamic Pricing
      let basePrice = dbProduct.price;
      if (dbProduct.stock > 0 && dbProduct.stock < 5) {
        basePrice = Number((basePrice * 1.15).toFixed(2));
      } else if (dbProduct.stock > 50) {
        basePrice = Number((basePrice * 0.90).toFixed(2));
      }

      // Check Group Buy Discount (20% off)
      let itemPrice = basePrice;
      if (groupBuyObj && groupBuyObj.product.toString() === dbProduct._id.toString()) {
        itemPrice = Number((itemPrice * 0.8).toFixed(2));
      }

      // Apply B2B Wholesale Pricing Discount (11-50: 15% off, 51+: 25% off)
      if (item.quantity >= 51) {
        itemPrice = Number((itemPrice * 0.75).toFixed(2));
      } else if (item.quantity >= 11) {
        itemPrice = Number((itemPrice * 0.85).toFixed(2));
      }

      // Add to array
      items.push({
        name: dbProduct.name,
        quantity: item.quantity,
        image: dbProduct.images[0] || '',
        price: itemPrice,
        product: dbProduct._id,
        status: 'Pending',
        estimatedDeliveryDate: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      });

      subtotal += itemPrice * item.quantity;
    }

    // Apply Coupon if applicable
    let discount = 0;
    if (couponCode) {
      const dbCoupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (dbCoupon && dbCoupon.expiryDate > Date.now()) {
        if (dbCoupon.discountType === 'percentage') {
          discount = (subtotal * dbCoupon.discountAmount) / 100;
        } else {
          discount = dbCoupon.discountAmount;
        }
      }
    }

    // Calculate points discount if selected
    let pointsDiscount = 0;
    let pointsUsed = 0;
    const userObj = await User.findById(req.user.id);
    
    if (redeemPoints && userObj && userObj.loyaltyPoints > 0) {
      const maxDiscount = subtotal - discount;
      const pointsToUse = Math.min(userObj.loyaltyPoints, Math.floor(maxDiscount * 100));
      pointsUsed = pointsToUse;
      pointsDiscount = pointsToUse / 100;
    }

    // Calculations
    const itemsPrice = subtotal - discount - pointsDiscount;
    const shippingPrice = itemsPrice > 100 ? 0 : 10; // Free shipping over $100
    const taxPrice = Number((0.1 * itemsPrice).toFixed(2)); // 10% tax
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    // Deduct stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // Heuristics checks for Fraud Detection
    let isSuspicious = false;
    const suspiciousReasons = [];

    // Heuristic 1: Total Price > 1500
    if (totalPrice > 1500) {
      isSuspicious = true;
      suspiciousReasons.push("Order total exceeds maximum normal purchase limit ($1,500)");
    }

    // Heuristic 2: Rapid successive orders from the same user (within 60 seconds)
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recentOrder = await Order.findOne({
      user: req.user.id,
      createdAt: { $gte: oneMinuteAgo }
    });
    if (recentOrder) {
      isSuspicious = true;
      suspiciousReasons.push("Multiple orders placed in rapid succession (within 1 minute)");
    }

    // Heuristic 3: Disposable/Suspicious email domain check
    if (userObj && userObj.email) {
      const emailLower = userObj.email.toLowerCase();
      const disposableDomains = ['tempmail.com', 'mailinator.com', 'yopmail.com', 'dispostable.com'];
      const emailDomain = emailLower.split('@')[1];
      if (disposableDomains.includes(emailDomain)) {
        isSuspicious = true;
        suspiciousReasons.push(`Account registered with a suspicious/disposable email domain: @${emailDomain}`);
      }
    }

    const suspiciousReason = suspiciousReasons.join('; ');

    // Calculate affiliate influencer commission if code matches
    let finalAffiliateRef = undefined;
    let affiliateCommission = 0;

    if (affiliateRef) {
      const influencer = await User.findOne({ referralCode: affiliateRef.trim().toUpperCase() });
      if (influencer) {
        finalAffiliateRef = affiliateRef.trim().toUpperCase();
        // 10% commission on itemsPrice subtotal
        affiliateCommission = Number((itemsPrice * 0.1).toFixed(2));
        influencer.affiliateEarnings = (influencer.affiliateEarnings || 0) + affiliateCommission;
        await influencer.save();
      }
    }

    const order = await Order.create({
      user: req.user.id,
      orderItems: items,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      isPaid: paymentMethod === 'COD' ? false : true, // Auto-paid for cards in sandbox
      paidAt: paymentMethod === 'COD' ? null : Date.now(),
      orderStatus: 'Pending',
      estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      isSuspicious,
      suspiciousReason,
      affiliateRef: finalAffiliateRef,
      affiliateCommission,
    });

    // Update user points and badges
    if (userObj) {
      if (redeemPoints && pointsUsed > 0) {
        userObj.loyaltyPoints -= pointsUsed;
      }
      
      const pointsEarned = Math.floor(totalPrice);
      userObj.loyaltyPoints = (userObj.loyaltyPoints || 0) + pointsEarned;

      // Check first purchase & referral reward
      const orderCount = await Order.countDocuments({ user: req.user.id });
      if (orderCount === 1) { // includes the newly created order
        if (!userObj.badges.includes('First Purchase')) {
          userObj.badges.push('First Purchase');
        }
        
        // Referrer Reward: award 200 points to the referrer
        if (userObj.referredBy) {
          const referrer = await User.findById(userObj.referredBy);
          if (referrer) {
            referrer.loyaltyPoints = (referrer.loyaltyPoints || 0) + 200;
            
            // Check if referrer qualifies for VIP
            const referrerOrders = await Order.find({ user: referrer._id });
            const referrerTotalSpent = referrerOrders.reduce((sum, o) => sum + o.totalPrice, 0);
            if ((referrerOrders.length >= 5 || referrerTotalSpent >= 500) && !referrer.badges.includes('VIP Customer')) {
              referrer.badges.push('VIP Customer');
            }
            await referrer.save();
          }
        }
      }

      // Check for VIP Customer Badge (placed >= 5 orders or spent >= 500)
      const userOrders = await Order.find({ user: req.user.id });
      const totalSpent = userOrders.reduce((sum, o) => sum + o.totalPrice, 0);
      if ((userOrders.length >= 5 || totalSpent >= 500) && !userObj.badges.includes('VIP Customer')) {
        userObj.badges.push('VIP Customer');
      }

      await userObj.save();
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify requesting user owns the order or is admin
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update order status (For Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.orderStatus = status;
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get PDF Invoice
// @route   GET /api/orders/:id/invoice
// @access  Private
exports.getInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify authorization
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to access invoice' });
    }

    // Set response headers to prompt download of PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=invoice-${order._id.toString().slice(-6)}.pdf`
    );

    generateInvoicePDF(order, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Get live order tracking coordinates & status
// @route   GET /api/orders/:id/tracking
// @access  Private
exports.getOrderTracking = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Set mock route: Warehouse (A) -> Customer (B)
    const startCoord = { lat: 17.4485, lng: 78.3741 }; // Hyderabad Hitech City
    const endCoord = { lat: 17.4585, lng: 78.3841 }; // Customer address point

    // Calculate progression based on 30 minutes countdown (1800000 ms)
    const deliveryDuration = 30 * 60 * 1000;
    const elapsed = Date.now() - new Date(order.createdAt).getTime();
    const progress = Math.min(1, Math.max(0, elapsed / deliveryDuration));

    // Calculate current GPS coordinates along the linear route path
    const currentCoord = {
      lat: startCoord.lat + (endCoord.lat - startCoord.lat) * progress,
      lng: startCoord.lng + (endCoord.lng - startCoord.lng) * progress
    };

    res.status(200).json({
      success: true,
      data: {
        orderId: order._id,
        progress,
        startCoord,
        endCoord,
        currentCoord,
        status: order.orderStatus,
        createdAt: order.createdAt,
        estimatedDeliveryTime: order.estimatedDeliveryTime
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Request order or specific item return & refund
// @route   POST /api/orders/:id/return
// @access  Private
exports.requestOrderReturn = async (req, res, next) => {
  try {
    const { itemId, reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (itemId) {
      // Return specific item
      const item = order.orderItems.id(itemId);
      if (!item) {
        return res.status(404).json({ success: false, message: 'Item not found in order' });
      }
      item.status = 'Return Requested';
      item.returnStatus = 'Requested';
      item.returnReason = reason || 'No reason provided';
    } else {
      // Return whole order
      order.orderStatus = 'Return Requested';
      order.returnStatus = 'Requested';
      order.returnReason = reason || 'No reason provided';
      
      // Update all items status
      order.orderItems.forEach(item => {
        item.status = 'Return Requested';
        item.returnStatus = 'Requested';
        item.returnReason = reason || 'No reason provided';
      });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Return request submitted successfully',
      data: order
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Developer endpoint: simulate updating status of a specific item (Partial Delivery testing)
// @route   PUT /api/orders/:id/item-status
// @access  Private
exports.updateItemStatus = async (req, res, next) => {
  try {
    const { itemId, status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const item = order.orderItems.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in order' });
    }

    item.status = status;
    if (status === 'Delivered') {
      item.deliveredAt = Date.now();
    }

    // Recalculate parent order status based on items
    const statuses = order.orderItems.map(i => i.status);
    const uniqueStatuses = [...new Set(statuses)];
    
    if (uniqueStatuses.length === 1) {
      order.orderStatus = uniqueStatuses[0];
    } else {
      // If we have mixed status items, set overall order status to "Processing" or "Shipped" depending on progress
      if (uniqueStatuses.includes('Delivered')) {
        order.orderStatus = 'Processing'; // Mixed/Partial state
      } else {
        order.orderStatus = uniqueStatuses[0];
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Item status updated successfully',
      data: order
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Developer endpoint: simulate updating return & refund status step-by-step
// @route   PUT /api/orders/:id/return-status
// @access  Private
exports.updateReturnStatus = async (req, res, next) => {
  try {
    const { itemId, returnStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (itemId) {
      const item = order.orderItems.id(itemId);
      if (!item) {
        return res.status(404).json({ success: false, message: 'Item not found' });
      }
      item.returnStatus = returnStatus;
      if (returnStatus === 'Refunded') {
        item.status = 'Returned';
      }
    } else {
      order.returnStatus = returnStatus;
      if (returnStatus === 'Refunded') {
        order.orderStatus = 'Returned';
        order.orderItems.forEach(item => {
          item.status = 'Returned';
          item.returnStatus = 'Refunded';
        });
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Return status updated to ${returnStatus}`,
      data: order
    });
  } catch (err) {
    next(err);
  }
};
