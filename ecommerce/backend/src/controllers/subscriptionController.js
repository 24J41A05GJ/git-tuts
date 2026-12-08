const User = require('../models/User');

// @desc    Subscribe to a monthly curation box
// @route   POST /api/subscriptions/subscribe
// @access  Private
exports.subscribe = async (req, res, next) => {
  try {
    const { planName, price } = req.body;

    if (!planName || !price) {
      return res.status(400).json({ success: false, message: 'Please provide plan name and price' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if already subscribed to this specific plan
    const alreadySubscribed = user.subscriptions.find(sub => sub.planName === planName && sub.status === 'Active');
    if (alreadySubscribed) {
      return res.status(400).json({ success: false, message: `You already have an active subscription to the ${planName}` });
    }

    user.subscriptions.push({
      planName,
      price,
      status: 'Active',
      nextDeliveryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: `Successfully subscribed to ${planName}!`,
      data: user.subscriptions
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user subscriptions
// @route   GET /api/subscriptions/my-subscriptions
// @access  Private
exports.getSubscriptions = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: user.subscriptions
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle active subscription status (pause or cancel)
// @route   PUT /api/subscriptions/:subId/status
// @access  Private
exports.toggleSubscription = async (req, res, next) => {
  try {
    const { status } = req.body; // Active, Paused, Cancelled
    if (!['Active', 'Paused', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid subscription status' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const subIndex = user.subscriptions.findIndex(sub => sub._id.toString() === req.params.subId);
    if (subIndex === -1) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    user.subscriptions[subIndex].status = status;
    if (status === 'Active') {
      user.subscriptions[subIndex].nextDeliveryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: `Subscription plan status updated to: ${status}`,
      data: user.subscriptions
    });
  } catch (err) {
    next(err);
  }
};
