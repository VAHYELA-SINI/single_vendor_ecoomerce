import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { resetUserPassword, clearError, clearSuccess } from '../store/slices/authSlice.js';
import { toast } from 'react-toastify';
import { Mail, ShieldAlert, Lock, Loader2 } from 'lucide-react';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, success } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (success) {
      toast.success('Password reset successfully! Please sign in with your new password.');
      dispatch(clearSuccess());
      navigate('/login');
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [success, error, navigate, dispatch]);

  const onSubmit = (data) => {
    dispatch(resetUserPassword(data));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Reset Password
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Please enter your email, the code you received, and your new password.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Email Address */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  placeholder="name@example.com"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                      message: 'Invalid email address'
                    }
                  })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 transition-all text-sm"
                />
              </div>
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
            </div>

            {/* Reset Code */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Reset Code</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <ShieldAlert className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="123456"
                  {...register('code', { required: 'Reset code is required' })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 transition-all text-sm"
                />
              </div>
              {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code.message}</p>}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('newPassword', { 
                    required: 'New password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 transition-all text-sm"
                />
              </div>
              {errors.newPassword && <p className="text-xs text-rose-500 mt-1">{errors.newPassword.message}</p>}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Reset Password'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
