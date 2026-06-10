import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { verifyOrderPayment } from '../store/slices/orderSlice.js';
import { CheckCircle, ShoppingBag, Loader2, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';

export const PaymentSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const isCod = searchParams.get('cod') === 'true';

  const { orderDetails, loading, error } = useSelector((state) => state.orders);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (isCod) {
      setVerified(true);
      return;
    }

    if (reference) {
      const verifyTrx = async () => {
        const result = await dispatch(verifyOrderPayment(reference));
        if (result.payload?.success) {
          setVerified(true);
          toast.success('Payment verified and order placed!');
        } else {
          toast.error('Payment verification failed');
        }
      };
      verifyTrx();
    } else {
      // If no reference and not COD, redirect home
      navigate('/');
    }
  }, [reference, isCod, dispatch, navigate]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
        <h2 className="text-xl font-bold text-slate-800">Verifying Payment...</h2>
        <p className="text-slate-500 text-xs">Connecting to payment gateway to confirm details</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4 text-center px-4">
        <XCircle className="w-16 h-16 text-rose-500" />
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Payment Verification Failed</h2>
        <p className="text-slate-500 text-sm max-w-md">{error || 'There was a problem verifying your payment with the server.'}</p>
        <Link to="/checkout" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-colors shadow-sm">
          Return to Checkout
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center space-y-6">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Order Confirmed!</h2>
          <p className="text-slate-500 text-sm">
            {isCod 
              ? 'Your order has been received and is being processed.'
              : 'Thank you! Your payment has been received and verified.'
            }
          </p>
        </div>

        {/* Order Details Preview */}
        {orderDetails && (
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-left space-y-3 text-xs text-slate-600">
            <div className="flex justify-between font-bold text-slate-800 text-sm border-b border-slate-200 pb-2 mb-1">
              <span>Order Ref:</span>
              <span className="font-mono text-indigo-600">{orderDetails._id}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Type:</span>
              <span className="font-semibold text-slate-800">{orderDetails.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Status:</span>
              <span className="font-semibold text-emerald-600">{orderDetails.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Amount:</span>
              <span className="font-bold text-slate-900 text-sm">{formatCurrency(orderDetails.totalAmount)}</span>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <Link to="/orders" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3 text-xs transition-colors shadow-sm">
            Track Orders
          </Link>
          <Link to="/" className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl py-3 text-xs transition-colors">
            Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
