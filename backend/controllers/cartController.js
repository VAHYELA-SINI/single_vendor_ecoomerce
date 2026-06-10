import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images isActive'
    });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/Sync cart items to database (used for guest cart merge or sync)
// @route   POST /api/cart
// @access  Private
export const saveCart = async (req, res, next) => {
  try {
    const { items } = req.body; // array of { product, quantity, variant }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    cart.items = items.map(item => ({
      product: item.product,
      quantity: Number(item.quantity) || 1,
      variant: item.variant || ''
    }));

    await cart.save();
    
    const populatedCart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images isActive'
    });

    res.json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc    Add single product item to cart
// @route   POST /api/cart/add
// @access  Private
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, variant } = req.body;
    const qty = Number(quantity) || 1;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('Product not found or unavailable');
    }

    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Only ${product.stock} items left in stock`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Check if item already exists with the same variant
    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId && item.variant === (variant || '')
    );

    if (itemIndex > -1) {
      // Check total combined stock
      const newQty = cart.items[itemIndex].quantity + qty;
      if (product.stock < newQty) {
        res.status(400);
        throw new Error(`Cannot add more. Only ${product.stock} items available in stock`);
      }
      cart.items[itemIndex].quantity = newQty;
    } else {
      cart.items.push({
        product: productId,
        quantity: qty,
        variant: variant || ''
      });
    }

    await cart.save();

    const populatedCart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images isActive'
    });

    res.json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove
// @access  Private
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId, variant } = req.body;

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => !(item.product.toString() === productId && item.variant === (variant || ''))
    );

    await cart.save();

    const populatedCart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images isActive'
    });

    res.json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/quantity
// @access  Private
export const updateQuantity = async (req, res, next) => {
  try {
    const { productId, variant, quantity } = req.body;
    const qty = Number(quantity);

    if (qty <= 0) {
      res.status(400);
      throw new Error('Quantity must be greater than 0');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Only ${product.stock} items left in stock`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId && item.variant === (variant || '')
    );

    if (itemIndex === -1) {
      res.status(404);
      throw new Error('Item not found in cart');
    }

    cart.items[itemIndex].quantity = qty;
    await cart.save();

    const populatedCart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images isActive'
    });

    res.json({ success: true, cart: populatedCart });
  } catch (error) {
    next(error);
  }
};
