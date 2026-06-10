import User from '../models/User.js';
import Order from '../models/Order.js';
import bcrypt from 'bcryptjs';

// @desc   Get all users (admin only)
// @route  GET /api/users
// @access Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc   Get single user with stats (admin only)
// @route  GET /api/users/:id
// @access Private/Admin
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Get user order stats
    const orders = await Order.find({ user: req.params.id });
    const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    res.json({
      success: true,
      user,
      stats: {
        totalOrders: orders.length,
        totalSpent: Math.round(totalSpent * 100) / 100
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Update user role (admin only)
// @route  PUT /api/users/:id/role
// @access Private/Admin
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) {
      res.status(400);
      throw new Error('Invalid role. Must be "customer" or "admin"');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent admin from removing their own admin role
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      res.status(400);
      throw new Error('You cannot remove your own admin role');
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Toggle user verification (admin only)
// @route  PUT /api/users/:id/verify
// @access Private/Admin
export const toggleUserVerification = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.isVerified = !user.isVerified;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isVerified ? 'verified' : 'unverified'} successfully`,
      user: { _id: user._id, isVerified: user.isVerified }
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Delete user (admin only)
// @route  DELETE /api/users/:id
// @access Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own account from admin panel');
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc   Get user's orders (admin only)
// @route  GET /api/users/:id/orders
// @access Private/Admin
export const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.params.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc   Update own profile (name/email)
// @route  PUT /api/users/profile
// @access Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    if (name) user.name = name;
    if (email) user.email = email;
    const updated = await user.save();
    res.json({ success: true, user: { _id: updated._id, name: updated.name, email: updated.email, role: updated.role } });
  } catch (error) {
    next(error);
  }
};

// @desc   Change own password
// @route  PUT /api/users/change-password
// @access Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};
