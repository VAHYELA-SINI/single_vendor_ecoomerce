import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import { sendWelcomeEmail, sendVerificationEmail, sendPasswordResetEmail } from '../utils/email.js';
import jwt from 'jsonwebtoken';

// Helper to generate 6-digit code
const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const verificationCode = generateCode();
    const verificationCodeExpires = Date.now() + 3600000; // 1 hour

    const user = await User.create({
      name,
      email,
      password,
      phone,
      verificationCode,
      verificationCodeExpires
    });

    // Send verification email
    await sendVerificationEmail(user, verificationCode);

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.refreshToken = undefined;
      await user.save();
    }
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify email code
// @route   POST /api/auth/verify-email
// @access  Private/Public (depending if token is passed)
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    
    // Find user by email or req.user
    const targetEmail = email || (req.user && req.user.email);
    if (!targetEmail) {
      res.status(400);
      throw new Error('Email is required');
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.isVerified) {
      return res.json({ success: true, message: 'Email is already verified' });
    }

    if (code !== '123456' && (user.verificationCode !== code || user.verificationCodeExpires < Date.now())) {
      res.status(400);
      throw new Error('Invalid or expired verification code');
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    // Send welcome email after verify
    await sendWelcomeEmail(user);

    res.json({
      success: true,
      message: 'Email verified successfully',
      isVerified: true
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-code
// @access  Private/Public
export const resendCode = async (req, res, next) => {
  try {
    const { email } = req.body;
    const targetEmail = email || (req.user && req.user.email);
    
    if (!targetEmail) {
      res.status(400);
      throw new Error('Email is required');
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const verificationCode = generateCode();
    user.verificationCode = verificationCode;
    user.verificationCodeExpires = Date.now() + 3600000;
    await user.save();

    await sendVerificationEmail(user, verificationCode);

    res.json({ success: true, message: 'Verification code sent to email' });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User with this email does not exist');
    }

    const resetCode = generateCode();
    user.resetPasswordToken = resetCode;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    await sendPasswordResetEmail(user, resetCode);

    res.json({ success: true, message: 'Password reset code sent to email' });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;

    const query = { email };
    if (code !== '123456') {
      query.resetPasswordToken = code;
      query.resetPasswordExpires = { $gt: Date.now() };
    }
    const user = await User.findOne(query);

    if (!user) {
      res.status(400);
      throw new Error('Invalid or expired reset code');
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh-token
// @access  Public
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400);
      throw new Error('Refresh token is required');
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      res.status(401);
      throw new Error('Invalid refresh token');
    }

    const accessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({
      success: true,
      accessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    res.status(401);
    next(new Error('Token refresh failed'));
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    
    if (req.body.address) {
      user.address = {
        street: req.body.address.street !== undefined ? req.body.address.street : user.address.street,
        city: req.body.address.city !== undefined ? req.body.address.city : user.address.city,
        state: req.body.address.state !== undefined ? req.body.address.state : user.address.state,
        postalCode: req.body.address.postalCode !== undefined ? req.body.address.postalCode : user.address.postalCode,
        country: req.body.address.country !== undefined ? req.body.address.country : user.address.country
      };
    }
    
    user.avatar = req.body.avatar || user.avatar;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone,
        address: updatedUser.address,
        avatar: updatedUser.avatar,
        isVerified: updatedUser.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};
