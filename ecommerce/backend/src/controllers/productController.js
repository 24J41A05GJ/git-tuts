const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get all products (with search, filter, sort, pagination)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, sort, minPrice, maxPrice, page, limit } = req.query;

    const query = {};

    // Search query (case insensitive)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Category filter
    if (category) {
      const dbCategory = await Category.findOne({ slug: category });
      if (dbCategory) {
        query.category = dbCategory._id;
      } else {
        // If category is an ObjectId directly
        query.category = category;
      }
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sort setup
    let sortBy = { createdAt: -1 }; // default newest
    if (sort) {
      if (sort === 'price-asc') sortBy = { price: 1 };
      else if (sort === 'price-desc') sortBy = { price: -1 };
      else if (sort === 'rating') sortBy = { rating: -1 };
      else if (sort === 'newest') sortBy = { createdAt: -1 };
    }

    // Pagination
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum);

    const processedProducts = products.map(prod => {
      const pObj = prod.toObject();
      if (pObj.stock > 0 && pObj.stock < 5) {
        pObj.originalPrice = pObj.price;
        pObj.price = Number((pObj.price * 1.15).toFixed(2));
        pObj.dynamicPricingApplied = 'high-demand';
      } else if (pObj.stock > 50) {
        pObj.originalPrice = pObj.price;
        pObj.price = Number((pObj.price * 0.90).toFixed(2));
        pObj.dynamicPricingApplied = 'high-supply';
      }
      return pObj;
    });

    res.status(200).json({
      success: true,
      count: processedProducts.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        total
      },
      data: processedProducts,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const pObj = product.toObject();
    if (pObj.stock > 0 && pObj.stock < 5) {
      pObj.originalPrice = pObj.price;
      pObj.price = Number((pObj.price * 1.15).toFixed(2));
      pObj.dynamicPricingApplied = 'high-demand';
    } else if (pObj.stock > 50) {
      pObj.originalPrice = pObj.price;
      pObj.price = Number((pObj.price * 0.90).toFixed(2));
      pObj.dynamicPricingApplied = 'high-supply';
    }

    res.status(200).json({
      success: true,
      data: pObj,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const oldPrice = product.price;

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Check if new price is lower than old price
    if (req.body.price && Number(req.body.price) < oldPrice) {
      const Wishlist = require('../models/Wishlist');
      const Notification = require('../models/Notification');
      
      // Find wishlists containing this product
      const wishlists = await Wishlist.find({ products: product._id });
      for (const wl of wishlists) {
        await Notification.create({
          user: wl.user,
          title: 'Wishlist Price Drop Alert! 📉',
          message: `The price of "${product.name}" in your wishlist dropped from $${oldPrice} to $${product.price}!`,
          type: 'price-drop',
          product: product._id,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create review for product
// @route   POST /api/products/:id/reviews
// @access  Private
exports.createProductReview = async (req, res, next) => {
  try {
    const { rating, comment, media } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if user already reviewed this product
    const alreadyReviewed = await Review.findOne({
      product: req.params.id,
      user: req.user.id,
    });

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'Product already reviewed by this user' });
    }

    // Check for Verified Purchase
    const Order = require('../models/Order');
    const hasOrdered = await Order.findOne({
      user: req.user.id,
      isPaid: true,
      'orderItems.product': req.params.id
    });
    const isVerifiedPurchase = !!hasOrdered;

    // AI Sentiment Analysis mock integration
    // Analyze words to give simple rating: positive / neutral / negative
    let sentiment = 'neutral';
    const cleanComment = comment.toLowerCase();
    const positiveWords = ['great', 'excellent', 'love', 'amazing', 'perfect', 'awesome', 'good', 'happy'];
    const negativeWords = ['bad', 'poor', 'worst', 'tight', 'broke', 'terrible', 'waste', 'disappointed', 'hate'];

    const hasPos = positiveWords.some(w => cleanComment.includes(w));
    const hasNeg = negativeWords.some(w => cleanComment.includes(w));

    if (hasPos && !hasNeg) sentiment = 'positive';
    if (hasNeg && !hasPos) sentiment = 'negative';

    const review = await Review.create({
      product: req.params.id,
      user: req.user.id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
      sentiment,
      media: media || [],
      isVerifiedPurchase,
    });

    // Check Top Reviewer achievement (reviews >= 3)
    const reviewCount = await Review.countDocuments({ user: req.user.id });
    if (reviewCount >= 3) {
      const userObj = await User.findById(req.user.id);
      if (userObj && !userObj.badges.includes('Top Reviewer')) {
        userObj.badges.push('Top Reviewer');
        await userObj.save();
      }
    }

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for product
// @route   GET /api/products/:id/reviews
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.id }).sort({ createdAt: -1 });

    // AI sentiment summary analytics for reviews
    const summary = {
      positive: reviews.filter(r => r.sentiment === 'positive').length,
      neutral: reviews.filter(r => r.sentiment === 'neutral').length,
      negative: reviews.filter(r => r.sentiment === 'negative').length,
      total: reviews.length
    };

    res.status(200).json({
      success: true,
      summary,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};
