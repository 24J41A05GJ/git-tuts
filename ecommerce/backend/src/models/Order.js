const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  orderItems: [
    {
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      image: { type: String, required: true },
      price: { type: Number, required: true },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
      },
      status: {
        type: String,
        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Return Requested', 'Returned'],
        default: 'Pending',
      },
      trackingNumber: { type: String, default: '' },
      estimatedDeliveryDate: { type: Date },
      returnReason: { type: String, default: '' },
      returnStatus: {
        type: String,
        enum: ['None', 'Requested', 'Approved', 'PickedUp', 'Refunded', 'Rejected'],
        default: 'None',
      }
    },
  ],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['Stripe', 'Razorpay', 'COD'],
  },
  paymentResult: {
    id: String,
    status: String,
    update_time: String,
    email_address: String,
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0.0,
  },
  taxPrice: {
    type: Number,
    required: true,
    default: 0.0,
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0.0,
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0,
  },
  isPaid: {
    type: Boolean,
    required: true,
    default: false,
  },
  paidAt: Date,
  isDelivered: {
    type: Boolean,
    required: true,
    default: false,
  },
  deliveredAt: Date,
  orderStatus: {
    type: String,
    required: true,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Return Requested', 'Returned'],
    default: 'Pending',
  },
  trackingNumber: {
    type: String,
    default: '',
  },
  estimatedDeliveryTime: {
    type: Date,
  },
  returnStatus: {
    type: String,
    enum: ['None', 'Requested', 'Approved', 'PickedUp', 'Refunded', 'Rejected'],
    default: 'None',
  },
  returnReason: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // Fraud detection fields
  isSuspicious: {
    type: Boolean,
    default: false,
  },
  suspiciousReason: {
    type: String,
    default: '',
  },
  // Affiliate Marketing fields
  affiliateRef: {
    type: String,
  },
  affiliateCommission: {
    type: Number,
    default: 0.0,
  },
});

module.exports = mongoose.model('Order', orderSchema);
