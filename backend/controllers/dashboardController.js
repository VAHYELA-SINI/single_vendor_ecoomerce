import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get Admin Dashboard metrics and chart data
// @route   GET /api/dashboard
// @access  Private/Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Metrics
    const totalProducts = await Product.countDocuments({});
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalOrders = await Order.countDocuments({});
    
    // Revenue from Paid or Delivered orders
    const revenueStats = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // 2. Recent Orders (last 5)
    const recentOrders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // 3. Monthly Sales Chart Data (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          paymentStatus: 'Paid',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          sales: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format monthly sales for chart
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthlySales = monthlySales.map(item => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      Sales: Math.round(item.sales * 100) / 100,
      Orders: item.count
    }));

    // 4. Product Performance (Top Selling Products)
    // Gather all products inside orders where paymentStatus is Paid
    const topProducts = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.product',
          name: { $first: '$products.name' },
          quantitySold: { $sum: '$products.quantity' },
          totalSales: { $sum: { $multiply: [{ $toDouble: '$products.price' }, '$products.quantity'] } }
        }
      },
      { $sort: { quantitySold: -1 } },
      { $limit: 5 }
    ]);

    // 5. Customer Growth (Last 6 Months Signups)
    const customerGrowth = await User.aggregate([
      {
        $match: {
          role: 'customer',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedCustomerGrowth = customerGrowth.map(item => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      Customers: item.count
    }));

    res.json({
      success: true,
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders,
        totalProducts,
        totalCustomers
      },
      recentOrders,
      monthlySales: formattedMonthlySales,
      topProducts,
      customerGrowth: formattedCustomerGrowth
    });
  } catch (error) {
    next(error);
  }
};
