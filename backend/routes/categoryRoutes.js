import express from 'express';
import { 
  getCategories, 
  createCategory, 
  updateCategory, 
  deleteCategory 
} from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .get(getCategories)
  .post(protect, admin, uploadSingle, createCategory);

router.route('/:id')
  .put(protect, admin, uploadSingle, updateCategory)
  .delete(protect, admin, deleteCategory);

export default router;
