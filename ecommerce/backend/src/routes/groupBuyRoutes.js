const express = require('express');
const { getProductGroupBuys, createGroupBuy, joinGroupBuy } = require('../controllers/groupBuyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public route to fetch active campaigns for a product
router.get('/:productId', getProductGroupBuys);

// Private routes require login
router.post('/create', protect, createGroupBuy);
router.post('/:id/join', protect, joinGroupBuy);

module.exports = router;
