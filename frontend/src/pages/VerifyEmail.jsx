import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { verifyUserEmail, resendVerificationCode, clearError, clearSuccess } from '../store/slices/authSlice.js';
import { toast } from 'react-toastify';
import { ShieldCheck, Loader2 } from 'lucide-react';

export const VerifyEmail = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, loading, error, success } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (success && user?.isVerified) {
      toast.success('Email verified successfully! Welcome to Candy Thrift Store.');
      dispatch(clearSuccess());
      navigate('/');
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [user, error, success, navigate, dispatch]);

  const onSubmit = (data) => {
    dispatch(verifyUserEmail({ email: user?.email, code: data.code }));
  };

  const handleResend = () => {
    dispatch(resendVerificationCode({ email: user?.email }));
    toast.info('Verification code resent to your email.');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Verify Email
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Please enter the 6-digit verification code sent to your registered email address.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 text-center">Verification Code</label>
            <input
              type="text"
              maxLength="6"
              placeholder="123456"
              {...register('code', { 
                required: 'Verification code is required',
                minLength: { value: 6, message: 'Code must be 6 digits' }
              })}
              className={`w-full text-center tracking-[0.5em] text-2xl font-bold py-3 bg-slate-50 border ${errors.code ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-200 focus:ring-indigo-500'} rounded-xl focus:outline-none focus:ring-2 focus:bg-white text-slate-800 transition-all`}
            />
            {errors.code && <p className="text-xs text-rose-500 text-center mt-2">{errors.code.message}</p>}
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Verify Email'
              )}
            </button>
            <button
              type="button"
              onClick={handleResend}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 text-center py-1 focus:outline-none"
            >
              Resend Code
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyEmail;
