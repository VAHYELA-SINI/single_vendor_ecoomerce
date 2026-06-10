import express from 'express';
import { 
  getWishlist, 
  addToWishlist, 
  removeFromWishlist 
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All wishlist routes protected

router.route('/')
  .get(getWishlist);

router.post('/add', addToWishlist);
router.post('/remove', removeFromWishlist);

export default router;
