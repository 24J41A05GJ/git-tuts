const express = require('express');
const {
  validateCoupon,
  getCoupons,
  createCoupon,
  toggleCoupon,
} = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Coupons require user login

router.post('/validate', validateCoupon);

router
  .route('/')
  .get(authorize('admin'), getCoupons)
  .post(authorize('admin'), createCoupon);

router
  .route('/:id')
  .put(authorize('admin'), toggleCoupon);

module.exports = router;
