import Product from '../models/Product.js';
import slugify from 'slugify';

// @desc    Get all products (with search, category, rating, price filters & sorting)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { keyword, category, minPrice, maxPrice, rating, sort, limit, page } = req.query;

    const query = { isActive: true };

    // Search keyword
    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Rating filter
    if (rating) {
      query.ratings = { $gte: Number(rating) };
    }

    // Sorting
    let sortQuery = { createdAt: -1 }; // Default newest
    if (sort) {
      if (sort === 'priceAsc') sortQuery = { price: 1 };
      else if (sort === 'priceDesc') sortQuery = { price: -1 };
      else if (sort === 'rating') sortQuery = { ratings: -1 };
      else if (sort === 'bestSelling') sortQuery = { numReviews: -1, ratings: -1 };
    }

    const pageSize = Number(limit) || 12;
    const currentPage = Number(page) || 1;

    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name')
      .sort(sortQuery)
      .limit(pageSize)
      .skip(pageSize * (currentPage - 1));

    res.json({
      success: true,
      products,
      page: currentPage,
      pages: Math.ceil(totalProducts / pageSize),
      totalProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ALL products for admin (including inactive/hidden)
// @route   GET /api/products/admin
// @access  Private/Admin
export const getAdminProducts = async (req, res, next) => {
  try {
    const { keyword, category, sort, limit, page } = req.query;

    const query = {};

    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }

    let sortQuery = { createdAt: -1 };
    if (sort === 'priceAsc') sortQuery = { price: 1 };
    else if (sort === 'priceDesc') sortQuery = { price: -1 };
    else if (sort === 'name') sortQuery = { name: 1 };

    const pageSize = Number(limit) || 100;
    const currentPage = Number(page) || 1;

    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name')
      .sort(sortQuery)
      .limit(pageSize)
      .skip(pageSize * (currentPage - 1));

    res.json({
      success: true,
      products,
      page: currentPage,
      pages: Math.ceil(totalProducts / pageSize),
      totalProducts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
export const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ featured: true, isActive: true })
      .populate('category', 'name')
      .limit(8);
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
export const getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    })
      .populate('category', 'name')
      .limit(4);

    res.json({ success: true, products: related });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, category, price, discountPrice, stock, featured, variants } = req.body;

    // Handle multiple uploaded files
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.images) {
      // support array of strings
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    const slug = slugify(name, { lower: true });

    let parsedVariants = [];
    if (variants) {
      try {
        parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;
      } catch (err) {
        parsedVariants = [];
      }
    }

    const product = await Product.create({
      name,
      slug,
      description,
      category,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : 0,
      stock: Number(stock),
      images,
      featured: featured === 'true' || featured === true,
      variants: parsedVariants
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const { name, description, category, price, discountPrice, stock, featured, variants, isActive } = req.body;

    if (name) {
      product.name = name;
      product.slug = slugify(name, { lower: true });
    }
    
    if (description) product.description = description;
    if (category) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (discountPrice !== undefined) product.discountPrice = Number(discountPrice);
    if (stock !== undefined) product.stock = Number(stock);
    if (featured !== undefined) product.featured = featured === 'true' || featured === true;
    if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;

    if (variants) {
      try {
        product.variants = typeof variants === 'string' ? JSON.parse(variants) : variants;
      } catch (err) {
        // ignore parsing error
      }
    }

    // Handle image updates
    let updatedImages = [];
    if (req.body.images !== undefined) {
      updatedImages = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      updatedImages = [...updatedImages, ...newImages];
    }
    if (req.body.images !== undefined || (req.files && req.files.length > 0)) {
      product.images = updatedImages;
    }

    const updatedProduct = await product.save();
    res.json({ success: true, product: updatedProduct });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};
