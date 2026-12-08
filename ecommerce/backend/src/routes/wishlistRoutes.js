const express = require('express');
const {
  getWishlist,
  toggleWishlist,
  getPublicWishlist,
  updateWishlistVisibility,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public route to view another user's shared wishlist
router.get('/public/:userId', getPublicWishlist);

// Private routes require login
router.use(protect);

router
  .route('/')
  .get(getWishlist)
  .post(toggleWishlist);

router.route('/visibility')
  .put(updateWishlistVisibility);

module.exports = router;
