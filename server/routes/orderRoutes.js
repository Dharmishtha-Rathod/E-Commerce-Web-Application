const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Authenticated users
router.post('/', requireAuth, createOrder);
router.get('/my', requireAuth, getMyOrders);

// Admin only
router.get('/', requireAuth, requireAdmin, getAllOrders);
router.put('/:id/status', requireAuth, requireAdmin, updateOrderStatus);

module.exports = router;
