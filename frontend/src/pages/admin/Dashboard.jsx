import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardMetrics } from '../../store/slices/adminSlice.js';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { DollarSign, FileText, ShoppingBag, Users, Loader2 } from 'lucide-react';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const Dashboard = () => {
  const dispatch = useDispatch();
  const { metrics, recentOrders, monthlySales, topProducts, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchDashboardMetrics());
  }, [dispatch]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Line Chart Configs (Monthly Sales)
  const lineChartData = {
    labels: monthlySales.map(item => item.name),
    datasets: [
      {
        label: 'Monthly Revenue (₦)',
        data: monthlySales.map(item => item.Sales),
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.3,
        fill: true
      }
    ]
  };

  // Bar Chart Configs (Product Performance)
  const barChartData = {
    labels: topProducts.map(item => item.name),
    datasets: [
      {
        label: 'Units Sold',
        data: topProducts.map(item => item.quantitySold),
        backgroundColor: 'rgba(168, 85, 247, 0.85)',
        borderRadius: 8
      }
    ]
  };

  const statCards = [
    { name: 'Total Revenue', value: formatCurrency(metrics.totalRevenue), icon: DollarSign, color: 'bg-emerald-500/10 text-emerald-600' },
    { name: 'Total Orders', value: metrics.totalOrders, icon: FileText, color: 'bg-indigo-500/10 text-indigo-600' },
    { name: 'Total Products', value: metrics.totalProducts, icon: ShoppingBag, color: 'bg-amber-500/10 text-amber-600' },
    { name: 'Total Customers', value: metrics.totalCustomers, icon: Users, color: 'bg-sky-500/10 text-sky-600' }
  ];

  if (loading && metrics.totalOrders === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Review shop-wide performance logs and client activities</p>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">{card.name}</span>
                <span className="text-2xl font-extrabold text-slate-900 leading-none">{card.value}</span>
              </div>
              <div className={`p-4 rounded-2xl ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* CHARTS CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">Monthly Sales Curve</h3>
          <div className="h-72 flex items-center justify-center">
            {monthlySales.length > 0 ? (
              <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : (
              <span className="text-slate-400 text-xs font-medium">No sales details logged yet</span>
            )}
          </div>
        </div>

        {/* Product Performance */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-800">Top Performing Products</h3>
          <div className="h-72 flex items-center justify-center">
            {topProducts.length > 0 ? (
              <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            ) : (
              <span className="text-slate-400 text-xs font-medium">No products sold yet</span>
            )}
          </div>
        </div>
      </div>

      {/* RECENT ORDERS TABLE */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800">Recent Orders placed</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-100">
            <thead>
              <tr className="text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-3">Order ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Payment Status</th>
                <th className="pb-3">Delivery Status</th>
                <th className="pb-3 text-right">Total Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 font-mono text-[10px] text-indigo-600">{order._id}</td>
                  <td className="py-3.5">{order.user?.name || 'Guest User'}</td>
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      order.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold">
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-bold text-slate-900">{formatCurrency(order.totalAmount)}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-6 text-slate-400">No orders logged yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
