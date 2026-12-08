const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.id }).populate('products');

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, products: [] });
    }

    res.status(200).json({
      success: true,
      data: wishlist,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle item in wishlist (Add/Remove)
// @route   POST /api/wishlist
// @access  Private
exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, products: [] });
    }

    const itemIndex = wishlist.products.indexOf(productId);
    let message = '';

    if (itemIndex > -1) {
      // Already exists, remove it
      wishlist.products.splice(itemIndex, 1);
      message = 'Product removed from wishlist';
    } else {
      // Add product
      wishlist.products.push(productId);
      message = 'Product added to wishlist';
    }

    wishlist.updatedAt = Date.now();
    await wishlist.save();

    const populatedWishlist = await Wishlist.findOne({ user: req.user.id }).populate('products');

    res.status(200).json({
      success: true,
      message,
      data: populatedWishlist,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get public wishlist of another user
// @route   GET /api/wishlist/public/:userId
// @access  Public
exports.getPublicWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.params.userId, visibility: 'public' }).populate('products');

    if (!wishlist) {
      return res.status(404).json({ success: false, message: 'Public wishlist not found or is set to private' });
    }

    res.status(200).json({
      success: true,
      data: wishlist,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle wishlist visibility (Public <-> Private)
// @route   PUT /api/wishlist/visibility
// @access  Private
exports.updateWishlistVisibility = async (req, res, next) => {
  try {
    const { visibility } = req.body;
    if (!['private', 'public'].includes(visibility)) {
      return res.status(400).json({ success: false, message: 'Invalid visibility value' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, products: [], visibility: 'private' });
    }

    wishlist.visibility = visibility;
    wishlist.updatedAt = Date.now();
    await wishlist.save();

    res.status(200).json({
      success: true,
      message: `Wishlist visibility updated to ${visibility}`,
      data: wishlist,
    });
  } catch (err) {
    next(err);
  }
};
