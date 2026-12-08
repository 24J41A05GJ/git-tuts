const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false, // Prevents sending password by default
  },
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // Gamification Fields
  loyaltyPoints: {
    type: Number,
    default: 0,
  },
  badges: {
    type: [String],
    default: [],
  },
  lastSpinDate: {
    type: Date,
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },
  // Two-Factor Authentication Fields
  twoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorTempOTP: String,
  twoFactorOTPSentAt: Date,
  // Business Expansion fields
  affiliateEarnings: {
    type: Number,
    default: 0,
  },
  subscriptions: [
    {
      planName: { type: String, required: true },
      price: { type: Number, required: true },
      status: { type: String, enum: ['Active', 'Paused', 'Cancelled'], default: 'Active' },
      nextDeliveryDate: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } // 30 days from now
    }
  ]
});

// Encrypt password using bcrypt & auto-generate unique referral code
userSchema.pre('save', async function (next) {
  // Generate referral code if not present
  if (!this.referralCode) {
    const cleanName = (this.name || 'USER').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'USER';
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.referralCode = `${cleanName}${rand}`;
  }

  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
