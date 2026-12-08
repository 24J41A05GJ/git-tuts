const express = require('express');
const { processCheckout, verifyPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Payment actions require user login

router.post('/checkout', processCheckout);
router.post('/verify', verifyPayment);

module.exports = router;
