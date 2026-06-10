import express from 'express';
import { 
  createOrder, 
  verifyPayment, 
  getMyOrders, 
  getOrderById, 
  getAllOrders, 
  updateOrderStatus, 
  cancelOrder, 
  refundOrder, 
  handlePaystackWebhook 
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Public webhook - MUST not have auth protect middleware!
router.post('/webhook', handlePaystackWebhook);

// Protected routes
router.use(protect);

router.route('/')
  .post(createOrder)
  .get(admin, getAllOrders);

router.post('/verify-payment', verifyPayment);
router.get('/my-orders', getMyOrders);

router.route('/:id')
  .get(getOrderById);

router.put('/:id/status', admin, updateOrderStatus);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/refund', admin, refundOrder);

export default router;
