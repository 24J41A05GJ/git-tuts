const User = require('../models/User');
const Coupon = require('../models/Coupon');

// @desc    Get user's points, badges, referral code, and daily spin availability
// @route   GET /api/gamification/status
// @access  Private
exports.getGamificationStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if daily spin is available (once per calendar date)
    const today = new Date().setHours(0, 0, 0, 0);
    const lastSpin = user.lastSpinDate ? new Date(user.lastSpinDate).setHours(0, 0, 0, 0) : null;
    const canSpin = !lastSpin || today !== lastSpin;

    res.status(200).json({
      success: true,
      data: {
        loyaltyPoints: user.loyaltyPoints || 0,
        badges: user.badges || [],
        referralCode: user.referralCode || '',
        canSpin,
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Spin the discount/loyalty points wheel
// @route   POST /api/gamification/spin
// @access  Private
exports.spinTheWheel = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Double check daily limit
    const today = new Date().setHours(0, 0, 0, 0);
    const lastSpin = user.lastSpinDate ? new Date(user.lastSpinDate).setHours(0, 0, 0, 0) : null;
    if (lastSpin && today === lastSpin) {
      return res.status(400).json({ success: false, message: 'Daily spin already used' });
    }

    // Wheel rewards array
    const options = [
      { type: 'points', value: 50, label: '50 Loyalty Points' },
      { type: 'points', value: 100, label: '100 Loyalty Points' },
      { type: 'points', value: 200, label: '200 Loyalty Points' },
      { type: 'coupon', value: 10, label: '10% Discount Coupon' },
      { type: 'coupon', value: 15, label: '15% Discount Coupon' },
      { type: 'coupon', value: 20, label: '20% Discount Coupon' },
      { type: 'points', value: 10, label: '10 Loyalty Points' },
    ];

    // Pick a random reward index
    const randomIndex = Math.floor(Math.random() * options.length);
    const reward = options[randomIndex];

    user.lastSpinDate = new Date();

    let couponCode = '';
    if (reward.type === 'points') {
      user.loyaltyPoints = (user.loyaltyPoints || 0) + reward.value;
    } else if (reward.type === 'coupon') {
      // Create a unique coupon code with spin prefix
      couponCode = `SPIN${reward.value}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      await Coupon.create({
        code: couponCode,
        discountType: 'percentage',
        discountAmount: reward.value,
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Expiry after 7 days
        isActive: true,
      });
    }

    await user.save();

    res.status(200).json({
      success: true,
      data: {
        rewardIndex: randomIndex,
        reward,
        couponCode,
        loyaltyPoints: user.loyaltyPoints,
      }
    });
  } catch (err) {
    next(err);
  }
};
