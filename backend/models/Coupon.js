import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Please provide a coupon code'],
    unique: true,
    trim: true,
    uppercase: true
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: [true, 'Please specify the discount type']
  },
  discountValue: {
    type: Number,
    required: [true, 'Please provide the discount value'],
    min: [0, 'Discount value must be positive']
  },
  expiryDate: {
    type: Date,
    required: [true, 'Please specify the expiration date']
  },
  usageLimit: {
    type: Number,
    required: [true, 'Please provide a usage limit'],
    default: 1
  },
  usedCount: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
