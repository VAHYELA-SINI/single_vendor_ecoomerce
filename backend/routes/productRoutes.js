import express from 'express';
import { 
  getProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  getFeaturedProducts, 
  getRelatedProducts,
  getAdminProducts
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, admin, uploadMultiple, createProduct);

// Admin-only route — returns ALL products including hidden/inactive
router.get('/admin', protect, admin, getAdminProducts);

router.get('/featured', getFeaturedProducts);

router.route('/:id')
  .get(getProductById)
  .put(protect, admin, uploadMultiple, updateProduct)
  .delete(protect, admin, deleteProduct);

router.get('/:id/related', getRelatedProducts);

export default router;
