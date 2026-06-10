import express from 'express';
import { 
  register, 
  login, 
  logout, 
  verifyEmail, 
  resendCode, 
  forgotPassword, 
  resetPassword, 
  refreshToken, 
  getProfile, 
  updateProfile 
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.post('/verify-email', verifyEmail);
router.post('/resend-code', resendCode);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh-token', refreshToken);

router.route('/profile')
  .get(protect, getProfile)
  .put(protect, updateProfile);

export default router;
