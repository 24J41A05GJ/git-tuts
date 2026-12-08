const express = require('express');
const {
  register,
  verifyEmail,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  verify2FA,
  toggle2FA,
  getLoginActivity,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.get('/verify/:token', verifyEmail);
router.post('/login', login);
router.post('/verify-2fa', verify2FA);
router.put('/2fa/toggle', protect, toggle2FA);
router.get('/login-activity', protect, getLoginActivity);
router.get('/me', protect, getMe);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);

module.exports = router;
