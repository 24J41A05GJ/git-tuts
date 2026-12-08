const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const LoginActivity = require('../models/LoginActivity');

// Helper to sign JWT token
const getSignedJwtToken = (user) => {
  return jwt.sign(
    { id: user._id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'super_secret_jwt_token_for_ecommerce_app_2026',
    { expiresIn: '30d' }
  );
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, referredByCode } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create verification token
    const verificationToken = crypto.randomBytes(20).toString('hex');

    // Process referral code
    let referredBy = undefined;
    let loyaltyPoints = 0;
    if (referredByCode) {
      const referrer = await User.findOne({ referralCode: referredByCode.trim().toUpperCase() });
      if (referrer) {
        referredBy = referrer._id;
        loyaltyPoints = 100; // award 100 loyalty points immediately to referee
      }
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      verificationToken,
      isVerified: true, // Auto-verified in development/demo mode for easy testing
      referredBy,
      loyaltyPoints,
    });

    // Create associated cart & wishlist
    await Cart.create({ user: user._id, items: [] });
    await Wishlist.create({ user: user._id, products: [] });

    // Print verification link in console for easy development testing
    const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify/${verificationToken}`;
    console.log(`\n=== EMAIL VERIFICATION SIMULATOR ===\nVerify link: ${verificationUrl}\n====================================\n`);

    res.status(201).json({
      success: true,
      message: 'Registration successful! Verification email simulated in server console.',
      verificationUrl // also send back for immediate UI verification convenience
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify email
// @route   GET /api/auth/verify/:token
// @access  Public
exports.verifyEmail = async (req, res, next) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid verification token' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    // Redirect or send HTML/JSON
    res.status(200).send(`
      <div style="font-family: sans-serif; text-align: center; margin-top: 100px; padding: 20px;">
        <h1 style="color: #6d28d9;">Email Verified Successfully!</h1>
        <p>You can now close this tab and log in to your account.</p>
        <a href="http://localhost:3000/login" style="display: inline-block; background-color: #6d28d9; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px;">Go to Login</a>
      </div>
    `);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      await LoginActivity.create({
        user: user._id,
        ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'Unknown Browser',
        status: 'failed_password'
      });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if email is verified (Auto-verify in development mode)
    if (!user.isVerified) {
      if (process.env.NODE_ENV === 'development') {
        user.isVerified = true;
        await user.save();
      } else {
        return res.status(401).json({ 
          success: false, 
          message: 'Please verify your email before logging in. (Check the backend console for the simulated link)' 
        });
      }
    }

    // Check 2FA
    if (user.twoFactorEnabled) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.twoFactorTempOTP = otp;
      user.twoFactorOTPSentAt = Date.now();
      await user.save();

      console.log(`\n=== 2FA OTP SIMULATOR ===\nOTP Code for ${user.email}: ${otp}\n=========================\n`);

      return res.status(200).json({
        success: true,
        twoFactorRequired: true,
        email: user.email,
        tempUserId: user._id
      });
    }

    // Standard Success Login without 2FA
    await LoginActivity.create({
      user: user._id,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'Unknown Browser',
      status: 'success'
    });

    const token = getSignedJwtToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify 2FA Code
// @route   POST /api/auth/verify-2fa
// @access  Public
exports.verify2FA = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP code' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const fiveMinutes = 5 * 60 * 1000;
    if (
      !user.twoFactorTempOTP ||
      user.twoFactorTempOTP !== otp.trim() ||
      !user.twoFactorOTPSentAt ||
      (Date.now() - new Date(user.twoFactorOTPSentAt).getTime() > fiveMinutes)
    ) {
      // Log failed 2FA login
      await LoginActivity.create({
        user: user._id,
        ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
        userAgent: req.headers['user-agent'] || 'Unknown Browser',
        status: 'failed_2fa'
      });

      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
    }

    // Clean up OTP fields
    user.twoFactorTempOTP = undefined;
    user.twoFactorOTPSentAt = undefined;
    await user.save();

    // Log success login
    await LoginActivity.create({
      user: user._id,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'Unknown Browser',
      status: 'success'
    });

    const token = getSignedJwtToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle 2FA for current user
// @route   PUT /api/auth/2fa/toggle
// @access  Private
exports.toggle2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.twoFactorEnabled = !user.twoFactorEnabled;
    await user.save();

    res.status(200).json({
      success: true,
      message: `2FA ${user.twoFactorEnabled ? 'enabled' : 'disabled'} successfully`,
      twoFactorEnabled: user.twoFactorEnabled,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user's login activity
// @route   GET /api/auth/login-activity
// @access  Private
exports.getLoginActivity = async (req, res, next) => {
  try {
    const activities = await LoginActivity.find({ user: req.user.id })
      .sort({ timestamp: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'There is no user with that email' });
    }

    // Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Set expire
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save();

    // Create reset URL
    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;
    console.log(`\n=== PASSWORD RESET SIMULATOR ===\nReset Link: ${resetUrl}\n================================\n`);

    res.status(200).json({
      success: true,
      message: 'Password reset link simulated in server console.',
      resetToken // send back for immediate UI verification convenience
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully!',
    });
  } catch (err) {
    next(err);
  }
};
