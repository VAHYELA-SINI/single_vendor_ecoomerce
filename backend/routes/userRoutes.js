import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateProfile,
  changePassword,
  updateUserRole,
  toggleUserVerification,
  deleteUser,
  getUserOrders
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Self-service Routes (must be above /:id to avoid route collision)
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Admin Routes
router.get('/', protect, admin, getAllUsers);
router.get('/:id', protect, admin, getUserById);
router.put('/:id/role', protect, admin, updateUserRole);
router.put('/:id/verify', protect, admin, toggleUserVerification);
router.delete('/:id', protect, admin, deleteUser);
router.get('/:id/orders', protect, admin, getUserOrders);

export default router;
