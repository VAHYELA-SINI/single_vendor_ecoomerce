import express from 'express';
import { 
  getCart, 
  saveCart, 
  addToCart, 
  removeFromCart, 
  updateQuantity 
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All cart routes protected

router.route('/')
  .get(getCart)
  .post(saveCart);

router.post('/add', addToCart);
router.post('/remove', removeFromCart);
router.put('/quantity', updateQuantity);

export default router;
