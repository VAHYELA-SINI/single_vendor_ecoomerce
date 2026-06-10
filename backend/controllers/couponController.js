import Coupon from '../models/Coupon.js';

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private/Admin
export const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a coupon
// @route   POST /api/coupons
// @access  Private/Admin
export const createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, expiryDate, usageLimit } = req.body;

    const couponExists = await Coupon.findOne({ code: code.toUpperCase() });
    if (couponExists) {
      res.status(400);
      throw new Error('Coupon code already exists');
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      expiryDate: new Date(expiryDate),
      usageLimit: Number(usageLimit) || 1
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a coupon
// @route   PUT /api/coupons/:id
// @access  Private/Admin
export const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }

    coupon.discountType = req.body.discountType || coupon.discountType;
    coupon.discountValue = req.body.discountValue !== undefined ? Number(req.body.discountValue) : coupon.discountValue;
    coupon.expiryDate = req.body.expiryDate ? new Date(req.body.expiryDate) : coupon.expiryDate;
    coupon.usageLimit = req.body.usageLimit !== undefined ? Number(req.body.usageLimit) : coupon.usageLimit;
    coupon.active = req.body.active !== undefined ? req.body.active : coupon.active;

    if (req.body.code) {
      coupon.code = req.body.code.toUpperCase();
    }

    const updatedCoupon = await coupon.save();
    res.json({ success: true, coupon: updatedCoupon });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
export const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found');
    }

    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate a coupon code (Customer side)
// @route   POST /api/coupons/validate
// @access  Private
export const validateCoupon = async (req, res, next) => {
  try {
    const { code, totalAmount } = req.body;
    if (!code) {
      res.status(400);
      throw new Error('Coupon code is required');
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });
    if (!coupon) {
      res.status(400);
      throw new Error('Invalid coupon code');
    }

    // Expiry Check
    if (new Date(coupon.expiryDate) < new Date()) {
      res.status(400);
      throw new Error('Coupon code has expired');
    }

    // Limit Check
    if (coupon.usedCount >= coupon.usageLimit) {
      res.status(400);
      throw new Error('Coupon usage limit has been reached');
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (coupon.discountValue / 100) * Number(totalAmount);
    } else {
      discountAmount = coupon.discountValue;
    }

    // Cap discount amount to totalAmount
    if (discountAmount > Number(totalAmount)) {
      discountAmount = Number(totalAmount);
    }

    res.json({
      success: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: Math.round(discountAmount * 100) / 100
    });
  } catch (error) {
    next(error);
  }
};
