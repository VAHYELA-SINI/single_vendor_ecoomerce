import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Save, Eye, EyeOff, Shield, Globe } from 'lucide-react';
import { updateUserProfile } from '../../store/slices/authSlice.js';

export const Settings = () => {
  const dispatch = useDispatch();
  const { user, accessToken } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const [storeSettings, setStoreSettings] = useState(() => {
    const saved = localStorage.getItem('storeSettings');
    return saved ? JSON.parse(saved) : {
      storeName: 'Candy Thrift Store',
      currency: 'NGN',
      timezone: 'Africa/Lagos',
      supportEmail: 'support@candythrift.com',
      maintenanceMode: false,
    };
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(updateUserProfile(profile)).unwrap();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSaving(true);
    try {
      const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.put(
        `${apiBaseUrl}/users/change-password`,
        { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleStoreSave = () => {
    localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
    toast.success('Store settings saved successfully');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', Icon: Shield },
    { id: 'password', label: 'Password', Icon: Eye },
    { id: 'store', label: 'Store', Icon: Globe },
  ];

  const inputClass =
    'w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white';

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your account and store preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSave} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Account Profile</h2>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Full Name</label>
            <input
              className={inputClass}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Email Address</label>
            <input
              type="email"
              className={inputClass}
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl shadow hover:from-indigo-700 hover:to-violet-700 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <form onSubmit={handlePasswordSave} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Change Password</h2>
          {[
            { key: 'currentPassword', label: 'Current Password', showKey: 'current' },
            { key: 'newPassword', label: 'New Password', showKey: 'new' },
            { key: 'confirmPassword', label: 'Confirm New Password', showKey: 'confirm' },
          ].map(({ key, label, showKey }) => (
            <div key={key}>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">{label}</label>
              <div className="relative">
                <input
                  type={showPw[showKey] ? 'text' : 'password'}
                  className={`${inputClass} pr-10`}
                  value={passwords[key]}
                  onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => ({ ...p, [showKey]: !p[showKey] }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw[showKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl shadow hover:from-indigo-700 hover:to-violet-700 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      )}

      {/* Store Settings Tab */}
      {activeTab === 'store' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Store Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Store Name</label>
              <input
                className={inputClass}
                value={storeSettings.storeName}
                onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Currency</label>
              <select
                className={inputClass}
                value={storeSettings.currency}
                onChange={(e) => setStoreSettings({ ...storeSettings, currency: e.target.value })}
              >
                <option value="NGN">NGN – Nigerian Naira</option>
                <option value="USD">USD – US Dollar</option>
                <option value="GBP">GBP – British Pound</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Timezone</label>
              <select
                className={inputClass}
                value={storeSettings.timezone}
                onChange={(e) => setStoreSettings({ ...storeSettings, timezone: e.target.value })}
              >
                <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                <option value="UTC">UTC</option>
                <option value="Europe/London">Europe/London</option>
                <option value="America/New_York">America/New_York</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Support Email</label>
              <input
                type="email"
                className={inputClass}
                value={storeSettings.supportEmail}
                onChange={(e) => setStoreSettings({ ...storeSettings, supportEmail: e.target.value })}
              />
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/70">
            <div>
              <p className="font-bold text-slate-800 text-sm">Maintenance Mode</p>
              <p className="text-xs text-slate-500">When enabled, the storefront will show a maintenance page to visitors.</p>
            </div>
            <button
              onClick={() => setStoreSettings((s) => ({ ...s, maintenanceMode: !s.maintenanceMode }))}
              className={`relative w-12 h-6 rounded-full transition-colors ${storeSettings.maintenanceMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${storeSettings.maintenanceMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <button
            onClick={handleStoreSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl shadow hover:from-indigo-700 hover:to-violet-700 transition-all"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </div>
      )}
    </div>
  );
};

export default Settings;
