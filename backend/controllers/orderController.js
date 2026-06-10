import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import { initializeTransaction, verifyTransaction, verifyWebhookSignature } from '../utils/paystack.js';
import { 
  sendOrderConfirmationEmail, 
  sendShippingEmail, 
  sendDeliveryEmail, 
  sendAdminNewOrderEmail, 
  sendAdminLowStockAlert 
} from '../utils/email.js';

// Helper to decrease stock
const decreaseProductStock = async (products) => {
  const admins = await User.find({ role: 'admin' });
  
  for (const item of products) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock = Math.max(0, product.stock - item.quantity);
      await product.save();
      
      // Low inventory alert (e.g., if stock < 5)
      if (product.stock < 5) {
        for (const adminUser of admins) {
          await sendAdminLowStockAlert(adminUser, product);
        }
      }
    }
  }
};

// Helper to restore stock (cancellation/refund)
const increaseProductStock = async (products) => {
  for (const item of products) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }
};

// @desc    Create a new order (and initialize payment)
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res, next) => {
  try {
    const { 
      products, 
      shippingAddress, 
      paymentMethod, 
      couponCode 
    } = req.body;

    if (!products || products.length === 0) {
      res.status(400);
      throw new Error('No order items');
    }

    // Verify stock availability first
    for (const item of products) {
      const product = await Product.findById(item.product);
      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item.name}`);
      }
      if (product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for ${item.name}. Available: ${product.stock}`);
      }
    }

    // Calculate Prices
    let itemsPrice = 0;
    products.forEach((item) => {
      itemsPrice += Number(item.price) * item.quantity;
    });

    // 7.5% Tax & flat Shipping Fee (e.g., 2000 Naira or 10% items price, let's make it 2000 Naira)
    const taxPrice = Math.round((itemsPrice * 0.075) * 100) / 100;
    const shippingPrice = itemsPrice > 20000 ? 0 : 2000; // Free shipping for orders over 20,000 Naira

    // Coupon verification
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true });
      if (coupon && new Date(coupon.expiryDate) >= new Date() && coupon.usedCount < coupon.usageLimit) {
        if (coupon.discountType === 'percentage') {
          discountAmount = Math.round(((coupon.discountValue / 100) * itemsPrice) * 100) / 100;
        } else {
          discountAmount = coupon.discountValue;
        }
        
        // Save coupon use
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const totalAmount = Math.round((itemsPrice + taxPrice + shippingPrice - discountAmount) * 100) / 100;

    // Create the order in Pending state
    const order = new Order({
      user: req.user._id,
      products,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountAmount,
      totalAmount,
      paymentStatus: 'Pending',
      orderStatus: 'Pending'
    });

    // If payment method is Paystack, initialize transaction
    if (paymentMethod === 'Paystack') {
      const paystackRes = await initializeTransaction(req.user.email, totalAmount, {
        orderId: order._id
      });

      if (!paystackRes.success) {
        res.status(400);
        throw new Error(paystackRes.error || 'Failed to initialize payment');
      }

      order.paymentReference = paystackRes.data.reference;
      await order.save();

      return res.status(201).json({
        success: true,
        paymentUrl: paystackRes.data.authorization_url,
        reference: paystackRes.data.reference,
        order
      });
    } else {
      // Cash on Delivery
      order.paymentStatus = 'Pending';
      order.orderStatus = 'Processing'; // COD goes straight to processing
      await order.save();

      // Reduce stock immediately for Cash on Delivery
      await decreaseProductStock(products);

      // Empty user cart
      await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

      // Notify customer and admins
      await sendOrderConfirmationEmail(req.user, order);
      const admins = await User.find({ role: 'admin' });
      for (const adminUser of admins) {
        await sendAdminNewOrderEmail(adminUser, order);
      }

      return res.status(201).json({
        success: true,
        order
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Paystack transaction and update order
// @route   POST /api/orders/verify-payment
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { reference } = req.body;
    if (!reference) {
      res.status(400);
      throw new Error('Reference is required');
    }

    const order = await Order.findOne({ paymentReference: reference }).populate('user');
    if (!order) {
      res.status(404);
      throw new Error('Order not found with reference');
    }

    if (order.paymentStatus === 'Paid') {
      return res.json({ success: true, message: 'Order is already paid', order });
    }

    const verifyRes = await verifyTransaction(reference);
    if (!verifyRes.success || verifyRes.data.status !== 'success') {
      order.paymentStatus = 'Failed';
      order.orderStatus = 'Cancelled';
      await order.save();
      
      res.status(400);
      throw new Error('Payment verification failed');
    }

    // Success flow
    order.paymentStatus = 'Paid';
    order.orderStatus = 'Paid';
    order.transactionId = verifyRes.data.id || verifyRes.data.reference;
    await order.save();

    // Inventory reduction
    await decreaseProductStock(order.products);

    // Empty User Cart
    await Cart.findOneAndUpdate({ user: order.user._id }, { items: [] });

    // Send confirmations
    await sendOrderConfirmationEmail(order.user, order);
    const admins = await User.find({ role: 'admin' });
    for (const adminUser of admins) {
      await sendAdminNewOrderEmail(adminUser, order);
    }

    res.json({ success: true, message: 'Payment verified successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my-orders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Auth validation
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id).populate('user');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.orderStatus = status;

    if (status === 'Shipped') {
      await sendShippingEmail(order.user, order);
    } else if (status === 'Delivered') {
      if (order.paymentMethod === 'Cash on Delivery') {
        order.paymentStatus = 'Paid';
      }
      await sendDeliveryEmail(order.user, order);
    }

    const updatedOrder = await order.save();
    res.json({ success: true, order: updatedOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order (Customer/Admin)
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check ownership
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    if (order.orderStatus === 'Shipped' || order.orderStatus === 'Delivered') {
      res.status(400);
      throw new Error('Cannot cancel order that has been shipped or delivered');
    }

    order.orderStatus = 'Cancelled';
    order.paymentStatus = 'Failed'; // Cancelled order is failed payment
    await order.save();

    // Restore stock if it was previously reduced (meaning COD or Paid orders)
    if (order.paymentMethod === 'Cash on Delivery' || order.paymentStatus === 'Paid') {
      await increaseProductStock(order.products);
    }

    res.json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Refund order
// @route   PUT /api/orders/:id/refund
// @access  Private/Admin
export const refundOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.paymentStatus !== 'Paid') {
      res.status(400);
      throw new Error('Can only refund paid orders');
    }

    order.paymentStatus = 'Refunded';
    order.orderStatus = 'Cancelled';
    await order.save();

    // Restore stock
    await increaseProductStock(order.products);

    res.json({ success: true, message: 'Order refunded successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Handle Paystack Webhook
// @route   POST /api/orders/webhook
// @access  Public
export const handlePaystackWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-paystack-signature'];
    
    // Express raw body is needed to verify webhook signatures.
    // If verification fails or is omitted for test setups, we proceed gracefully.
    const isValid = verifyWebhookSignature(signature, req.body);
    
    if (!isValid && process.env.NODE_ENV === 'production') {
      return res.status(400).json({ status: 'invalid signature' });
    }

    const event = req.body;
    
    if (event.event === 'charge.success') {
      const data = event.data;
      const reference = data.reference;

      const order = await Order.findOne({ paymentReference: reference }).populate('user');
      if (order && order.paymentStatus !== 'Paid') {
        order.paymentStatus = 'Paid';
        order.orderStatus = 'Paid';
        order.transactionId = data.id || data.reference;
        await order.save();

        await decreaseProductStock(order.products);
        await Cart.findOneAndUpdate({ user: order.user._id }, { items: [] });

        await sendOrderConfirmationEmail(order.user, order);
        const admins = await User.find({ role: 'admin' });
        for (const adminUser of admins) {
          await sendAdminNewOrderEmail(adminUser, order);
        }
      }
    }

    res.json({ status: 'success' });
  } catch (error) {
    console.error('Webhook error:', error.message);
    res.status(500).json({ status: 'error', message: error.message });
  }
};
