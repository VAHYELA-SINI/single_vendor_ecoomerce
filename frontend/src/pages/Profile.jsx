import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserProfile, updateUserProfile, clearSuccess, clearError } from '../store/slices/authSlice.js';
import { toast } from 'react-toastify';
import { User, Phone, MapPin, Lock, Loader2 } from 'lucide-react';

export const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading, success, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { register: registerPass, handleSubmit: handleSubmitPass, reset: resetPass, formState: { errors: errorsPass } } = useForm();

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  // Load details into inputs
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        phone: user.phone || '',
        address: {
          street: user.address?.street || '',
          city: user.address?.city || '',
          state: user.address?.state || '',
          postalCode: user.address?.postalCode || '',
          country: user.address?.country || ''
        }
      });
    }
  }, [user, reset]);

  useEffect(() => {
    if (success) {
      toast.success('Profile updated successfully!');
      dispatch(clearSuccess());
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [success, error, dispatch]);

  const onProfileSubmit = (data) => {
    dispatch(updateUserProfile(data));
  };

  const onPasswordSubmit = (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    dispatch(updateUserProfile({ password: data.newPassword }));
    resetPass();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Account Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your delivery addresses and password configurations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* EDIT DETAILS */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-800">Personal Information</h2>
          </div>

          <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                />
                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Number</label>
                <input
                  type="text"
                  {...register('phone')}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                />
              </div>
            </div>

            {/* Address fields */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4.5 h-4.5 text-indigo-500" />
                <span className="text-sm font-bold text-slate-800">Default Shipping Address</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Street</label>
                  <input
                    type="text"
                    {...register('address.street')}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">City</label>
                  <input
                    type="text"
                    {...register('address.city')}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">State</label>
                  <input
                    type="text"
                    {...register('address.state')}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Postal Code</label>
                  <input
                    type="text"
                    {...register('address.postalCode')}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Country</label>
                  <input
                    type="text"
                    {...register('address.country')}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-colors shadow-sm disabled:bg-slate-300"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Profiles'}
              </button>
            </div>
          </form>
        </div>

        {/* PASSWORD FORM */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="w-5 h-5 text-rose-500" />
            <h2 className="text-base font-bold text-slate-800 font-sans">Change Password</h2>
          </div>

          <form onSubmit={handleSubmitPass(onPasswordSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">New Password</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                {...registerPass('newPassword', { 
                  required: 'New password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                className={`w-full px-3 py-2.5 bg-slate-50 border ${errorsPass.newPassword ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none text-xs`}
              />
              {errorsPass.newPassword && <p className="text-xs text-rose-500 mt-1">{errorsPass.newPassword.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm password"
                {...registerPass('confirmPassword', { required: 'Please confirm your password' })}
                className={`w-full px-3 py-2.5 bg-slate-50 border ${errorsPass.confirmPassword ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none text-xs`}
              />
              {errorsPass.confirmPassword && <p className="text-xs text-rose-500 mt-1">{errorsPass.confirmPassword.message}</p>}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl py-3 text-xs transition-colors shadow-sm disabled:bg-slate-300"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
