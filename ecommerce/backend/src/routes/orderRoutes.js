const express = require('express');
const {
  createOrder,
  getOrder,
  getMyOrders,
  updateOrderStatus,
  getInvoice,
  getOrderTracking,
  requestOrderReturn,
  updateItemStatus,
  updateReturnStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All order routes require login

router.route('/')
  .post(createOrder);

router.route('/myorders')
  .get(getMyOrders);

router.route('/:id')
  .get(getOrder);

router.route('/:id/status')
  .put(authorize('admin'), updateOrderStatus);

router.route('/:id/invoice')
  .get(getInvoice);

router.route('/:id/tracking')
  .get(getOrderTracking);

router.route('/:id/return')
  .post(requestOrderReturn);

router.route('/:id/item-status')
  .put(updateItemStatus);

router.route('/:id/return-status')
  .put(updateReturnStatus);

module.exports = router;
