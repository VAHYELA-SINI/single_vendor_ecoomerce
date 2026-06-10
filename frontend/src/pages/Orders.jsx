import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders, cancelOrder, clearOrderSuccess } from '../store/slices/orderSlice.js';
import { toast } from 'react-toastify';
import { FileText, Loader2, ArrowRight, Truck, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export const Orders = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { orders, loading, success } = useSelector((state) => state.orders);

  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      dispatch(fetchMyOrders());
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (success) {
      dispatch(clearOrderSuccess());
      dispatch(fetchMyOrders());
    }
  }, [success, dispatch]);

  const handleCancelOrder = (id) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      dispatch(cancelOrder(id));
      toast.success('Order cancelled successfully!');
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-sm inline-flex items-center gap-1 ";
    switch (status) {
      case 'Pending':
        return <span className={base + "bg-amber-50 text-amber-700 border border-amber-200"}><AlertCircle className="w-3.5 h-3.5" /> Pending</span>;
      case 'Paid':
        return <span className={base + "bg-indigo-50 text-indigo-700 border border-indigo-200"}><CheckCircle2 className="w-3.5 h-3.5" /> Paid</span>;
      case 'Processing':
        return <span className={base + "bg-blue-50 text-blue-700 border border-blue-200"}><Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing</span>;
      case 'Shipped':
        return <span className={base + "bg-purple-50 text-purple-700 border border-purple-200"}><Truck className="w-3.5 h-3.5" /> Shipped</span>;
      case 'Delivered':
        return <span className={base + "bg-emerald-50 text-emerald-700 border border-emerald-200"}><CheckCircle2 className="w-3.5 h-3.5" /> Delivered</span>;
      case 'Cancelled':
        return <span className={base + "bg-rose-50 text-rose-700 border border-rose-200"}><XCircle className="w-3.5 h-3.5" /> Cancelled</span>;
      default:
        return <span className={base + "bg-slate-50 text-slate-700"}>{status}</span>;
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Orders</h1>
        <p className="text-slate-500 text-sm mt-1">Track progress, shipments, and review order logs</p>
      </div>

      {loading && orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full">
            <FileText className="w-12 h-12" />
          </div>
          <span className="text-slate-400 text-sm font-semibold">You have not placed any orders yet</span>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order._id;
            
            return (
              <div key={order._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden transition-all">
                {/* Header preview row */}
                <div 
                  onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 hover:bg-slate-50 cursor-pointer select-none"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold text-indigo-600 block">ID: {order._id}</span>
                    <span className="text-slate-400 text-[11px] font-semibold">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <span className="text-slate-900 font-extrabold text-sm">{formatCurrency(order.totalAmount)}</span>
                      <span className="text-slate-400 text-[10px] block font-semibold">{order.products.length} items</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {getStatusBadge(order.orderStatus)}
                      <ArrowRight className={`w-4 h-4 text-slate-400 transform transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </div>
                </div>

                {/* Expanded Details Row */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-5 sm:p-6 bg-slate-50/50 space-y-6 animate-in slide-in-from-top duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Products List */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Items Summary</h3>
                        <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-100">
                          {order.products.map((item, index) => (
                            <div key={index} className="flex justify-between items-center gap-3 text-xs">
                              <div>
                                <span className="font-bold text-slate-800">{item.name}</span>
                                {item.variant && <span className="text-[10px] text-slate-400 ml-1.5 font-semibold">({item.variant})</span>}
                                <span className="text-slate-500 block">Qty: {item.quantity}</span>
                              </div>
                              <span className="font-semibold text-slate-900">{formatCurrency(Number(item.price))}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Shipping & Payment Meta */}
                      <div className="space-y-6">
                        <div className="space-y-2 text-xs">
                          <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Shipping Address</h3>
                          <p className="bg-white p-3 rounded-xl border border-slate-100 text-slate-700 leading-relaxed">
                            {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Payment Method</span>
                            <span className="font-bold text-slate-800 mt-0.5 block">{order.paymentMethod}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Payment Status</span>
                            <span className="font-bold text-slate-800 mt-0.5 block">{order.paymentStatus}</span>
                          </div>
                        </div>

                        {/* Order cancellation trigger */}
                        {(order.orderStatus === 'Pending' || order.orderStatus === 'Paid') && (
                          <div className="pt-2">
                            <button
                              onClick={() => handleCancelOrder(order._id)}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 font-bold border border-rose-200 rounded-xl px-5 py-2.5 text-xs transition-colors"
                            >
                              Cancel Order
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
