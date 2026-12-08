const GroupBuy = require('../models/GroupBuy');

// @desc    Get all active Group Buy campaigns for a product
// @route   GET /api/groupbuys/:productId
// @access  Public
exports.getProductGroupBuys = async (req, res, next) => {
  try {
    const groupBuys = await GroupBuy.find({
      product: req.params.productId,
      status: 'active',
      expiryDate: { $gt: Date.now() }
    });

    res.status(200).json({
      success: true,
      count: groupBuys.length,
      data: groupBuys
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new Group Buy campaign room
// @route   POST /api/groupbuys/create
// @access  Private
exports.createGroupBuy = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    // Check if user already has an active group buy for this product
    const existing = await GroupBuy.findOne({
      product: productId,
      creator: req.user.id,
      status: 'active',
      expiryDate: { $gt: Date.now() }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active Group Buy room for this product!',
        data: existing
      });
    }

    const groupBuy = await GroupBuy.create({
      product: productId,
      creator: req.user.id,
      creatorName: req.user.name,
      members: [{ user: req.user.id, name: req.user.name }],
      status: 'active',
    });

    res.status(201).json({
      success: true,
      message: 'Group Buy room created successfully!',
      data: groupBuy
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Join an existing Group Buy campaign room
// @route   POST /api/groupbuys/:id/join
// @access  Private
exports.joinGroupBuy = async (req, res, next) => {
  try {
    const groupBuy = await GroupBuy.findById(req.params.id);
    if (!groupBuy) {
      return res.status(404).json({ success: false, message: 'Group Buy room not found' });
    }

    // Check if expired
    if (groupBuy.expiryDate < Date.now() || groupBuy.status !== 'active') {
      groupBuy.status = 'expired';
      await groupBuy.save();
      return res.status(400).json({ success: false, message: 'This Group Buy campaign has expired or closed.' });
    }

    // Check if user is already a member
    const isMember = groupBuy.members.some(member => member.user.toString() === req.user.id);
    if (isMember) {
      return res.status(400).json({ success: false, message: 'You are already a member of this Group Buy campaign!' });
    }

    // Add user as member
    groupBuy.members.push({ user: req.user.id, name: req.user.name });

    // Check if full (5 members)
    if (groupBuy.members.length >= groupBuy.maxMembers) {
      groupBuy.status = 'completed';
    }

    await groupBuy.save();

    res.status(200).json({
      success: true,
      message: groupBuy.status === 'completed' 
        ? 'Group Buy completed! 20% discount is now active.' 
        : 'Successfully joined the Group Buy team!',
      data: groupBuy
    });
  } catch (err) {
    next(err);
  }
};
