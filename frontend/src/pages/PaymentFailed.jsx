import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle, ArrowLeft } from 'lucide-react';

export const PaymentFailed = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center space-y-6">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-rose-100 text-rose-600">
          <XCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Payment Cancelled</h2>
          <p className="text-slate-500 text-sm">
            Your transaction was not completed or has failed. No charges were made.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link to="/checkout" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3 text-xs transition-colors shadow-sm">
            Retry Checkout
          </Link>
          <Link to="/cart" className="flex items-center justify-center text-xs font-semibold text-slate-500 hover:text-slate-700 py-1">
            <ArrowLeft className="w-4 h-4 mr-1" /> Return to Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailed;
