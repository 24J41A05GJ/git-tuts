const express = require('express');
const {
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getAdminOrders,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin')); // Secure entire admin routes sub-tree

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAdminOrders);

router.route('/users')
  .get(getUsers);

router.route('/users/:id')
  .put(updateUserRole)
  .delete(deleteUser);

module.exports = router;
