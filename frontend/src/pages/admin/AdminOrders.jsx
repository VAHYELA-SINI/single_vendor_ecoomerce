import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrdersAdmin, updateOrderStatusAdmin, refundOrderAdmin } from '../../store/slices/orderSlice.js';
import { toast } from 'react-toastify';
import { Loader2, Truck, CheckCircle2, XCircle, AlertCircle, RotateCcw } from 'lucide-react';

export const AdminOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state) => state.orders);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    dispatch(fetchAllOrdersAdmin());
  }, [dispatch]);

  const handleStatusUpdate = async (id, status) => {
    const result = await dispatch(updateOrderStatusAdmin({ id, status }));
    if (result.payload?.success) {
      toast.success(`Order status updated to ${status}`);
    } else {
      toast.error(result.payload || 'Failed to update status');
    }
  };

  const handleRefund = async (id) => {
    if (!window.confirm('Are you sure you want to refund this order?')) return;
    const result = await dispatch(refundOrderAdmin(id));
    if (result.payload?.success) {
      toast.success('Order refunded successfully');
    } else {
      toast.error(result.payload || 'Refund failed');
    }
  };

  const statusColors = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Paid: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Processing: 'bg-blue-50 text-blue-700 border-blue-200',
    Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">All Orders</h1>
        <p className="text-slate-500 text-sm mt-1">Manage order statuses, shipping updates and refunds</p>
      </div>

      {loading && orders.length === 0 ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 text-indigo-600 animate-spin" /></div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order._id;
            return (
              <div key={order._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Header Row */}
                <div
                  onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-50 cursor-pointer"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-indigo-600 block">{order._id}</span>
                    <span className="text-[11px] text-slate-400 font-semibold">{order.user?.name} · {order.user?.email}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-900 text-sm">{formatCurrency(order.totalAmount)}</span>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${statusColors[order.orderStatus] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                      {order.orderStatus}
                    </span>
                    <span className="text-[10px] text-slate-400 hidden md:block">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50/50 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Items */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Order Items</h3>
                        <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-2">
                          {order.products.map((item, i) => (
                            <div key={i} className="flex justify-between text-xs">
                              <span className="font-bold text-slate-800">{item.name} {item.variant ? `(${item.variant})` : ''} ×{item.quantity}</span>
                              <span className="font-semibold text-slate-600">{formatCurrency(Number(item.price))}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Status Update Controls */}
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2">Update Status</h3>
                          <div className="flex flex-wrap gap-2">
                            {['Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                              <button
                                key={s}
                                onClick={() => handleStatusUpdate(order._id, s)}
                                disabled={order.orderStatus === s}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all ${
                                  order.orderStatus === s
                                    ? `${statusColors[s]} opacity-60 cursor-default`
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Payment</span>
                            <span className="font-bold text-slate-800">{order.paymentMethod}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Pay Status</span>
                            <span className={`font-bold ${order.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.paymentStatus}</span>
                          </div>
                        </div>

                        {/* Shipping Address */}
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Ship to</span>
                          <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-100">
                            {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.country}
                          </p>
                        </div>

                        {order.paymentStatus === 'Paid' && order.orderStatus !== 'Refunded' && (
                          <button
                            onClick={() => handleRefund(order._id)}
                            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 border border-rose-200 hover:bg-rose-50 bg-rose-50/50 px-4 py-2.5 rounded-xl transition-all"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Refund Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {orders.length === 0 && (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 text-slate-400 text-sm font-semibold">
              No orders have been placed yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
