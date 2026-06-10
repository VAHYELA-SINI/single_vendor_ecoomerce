import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a product description']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Please specify a category']
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price must be positive']
  },
  discountPrice: {
    type: Number,
    default: 0,
    validate: {
      validator: function (value) {
        // Only validate if discountPrice is provided and greater than 0
        if (!value) return true;
        return value < this.price;
      },
      message: 'Discount price must be less than the regular price'
    }
  },
  stock: {
    type: Number,
    required: [true, 'Please specify the stock count'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  images: [{
    type: String
  }],
  variants: [{
    name: { type: String, required: true }, // e.g., 'Size', 'Color'
    options: [{ type: String, required: true }] // e.g., ['S', 'M', 'L'], ['Red', 'Green']
  }],
  ratings: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Product = mongoose.model('Product', productSchema);
export default Product;
