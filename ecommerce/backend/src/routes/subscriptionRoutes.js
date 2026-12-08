const express = require('express');
const {
  subscribe,
  getSubscriptions,
  toggleSubscription
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/subscribe', protect, subscribe);
router.get('/my-subscriptions', protect, getSubscriptions);
router.put('/:subId/status', protect, toggleSubscription);

module.exports = router;
