const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    AI Customer Support Chatbot
// @route   POST /api/ai/chatbot
// @access  Public
exports.chatbot = async (req, res, next) => {
  try {
    const { message, orderId } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const input = message.toLowerCase();
    let reply = '';
    let products = [];
    let order = null;

    // 1. Check if user is asking about order tracking
    if (input.includes('order') || input.includes('track') || input.includes('status') || orderId) {
      // Look for order reference in the message (e.g. 24 hex characters for ObjectId)
      const matches = input.match(/[0-9a-f]{24}/i);
      const searchId = matches ? matches[0] : orderId;

      if (searchId) {
        order = await Order.findById(searchId);
        if (order) {
          reply = `I found your order! The current status of Order **#${order._id.toString().slice(-6)}** is **${order.orderStatus}**.
It contains ${order.orderItems.length} items totaling $${order.totalPrice.toFixed(2)}. ${
            order.trackingNumber ? `Your tracking number is **${order.trackingNumber}**.` : 'No tracking number assigned yet.'
          }`;
        } else {
          reply = `I couldn't find an order with the ID "${searchId}". Please check your order details in your profile dashboard.`;
        }
      } else {
        reply = "To track your order, please type your order ID (e.g., 'Track order 64a8...'). You can find this on your profile history page!";
      }
    }
    // 2. Check if user is asking for product suggestions / recommendations
    else if (input.includes('recommend') || input.includes('suggest') || input.includes('best') || input.includes('featured')) {
      products = await Product.find({ isFeatured: true }).limit(3).populate('category', 'name');
      reply = "Here are some of our **top featured products** recommended just for you based on popularity:";
    }
    // 3. Search catalog products if user asks for specific types
    else if (input.includes('have') || input.includes('show') || input.includes('buy') || input.includes('product') || input.includes('catalog')) {
      // Find keywords matching tags
      const items = await Product.find({}).populate('category', 'name');
      const matched = items.filter(item => 
        input.includes(item.name.toLowerCase()) || 
        item.tags.some(tag => input.includes(tag.toLowerCase())) ||
        item.category.name.toLowerCase().includes(input)
      );

      if (matched.length > 0) {
        products = matched.slice(0, 3);
        reply = `Yes, we have products matching your request! Take a look at these:`;
      } else {
        products = await Product.find({}).limit(2);
        reply = `I couldn't find a direct match, but here are some of our popular products:`;
      }
    }
    // 4. Greetings
    else if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      reply = "Hello! I am your AI Customer Assistant. I can recommend products, track orders, or answer catalog questions. What can I do for you today?";
    }
    // 5. Help / Capabilities
    else {
      reply = "I'm here to assist! You can ask me to:\n- **Recommend** products\n- **Track** an order (e.g., 'track order <id>')\n- Search for specific products (e.g., 'Do you have headphones?')";
    }

    res.status(200).json({
      success: true,
      reply,
      products
    });
  } catch (err) {
    next(err);
  }
};

// @desc    AI Product Recommendation Engine
// @route   GET /api/ai/recommendations
// @access  Public
exports.getRecommendations = async (req, res, next) => {
  try {
    const { tags, limit } = req.query;
    const limitNum = parseInt(limit, 10) || 4;

    let query = {};
    if (tags) {
      const tagList = tags.split(',').map(t => t.trim());
      query = { tags: { $in: tagList } };
    }

    // Retrieve recommendations matching tags or featured flags
    let recommended = await Product.find(query)
      .populate('category', 'name slug')
      .limit(limitNum);

    // Fallback if no matching tags found
    if (recommended.length < limitNum) {
      const additional = await Product.find({ _id: { $notin: recommended.map(p => p._id) } })
        .populate('category', 'name slug')
        .limit(limitNum - recommended.length);
      recommended = [...recommended, ...additional];
    }

    res.status(200).json({
      success: true,
      data: recommended,
    });
  } catch (err) {
    next(err);
  }
};
