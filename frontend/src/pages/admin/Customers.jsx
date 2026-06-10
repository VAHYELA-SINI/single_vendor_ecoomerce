import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllUsers,
  fetchUserDetails,
  fetchUserOrders,
  updateUserRole,
  toggleUserVerification,
  deleteUserAdmin,
  clearSelectedUser,
  clearAdminSuccess
} from '../../store/slices/adminSlice.js';
import { toast } from 'react-toastify';
import {
  Loader2,
  UserCircle2,
  Search,
  Shield,
  ShieldCheck,
  BadgeCheck,
  BadgeX,
  Trash2,
  X,
  ChevronDown,
  Package,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShoppingBag,
  DollarSign,
  Eye
} from 'lucide-react';

export const Customers = () => {
  const dispatch = useDispatch();
  const {
    users,
    loading,
    selectedUser,
    selectedUserStats,
    selectedUserOrders,
    userLoading,
    success
  } = useSelector((state) => state.admin);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [activeRoleDropdown, setActiveRoleDropdown] = useState(null);

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      dispatch(clearAdminSuccess());
    }
  }, [success, dispatch]);

  const filtered = (users || []).filter((u) => {
    const matchSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleViewDetails = (userId) => {
    dispatch(fetchUserDetails(userId));
    dispatch(fetchUserOrders(userId));
    setShowDetailsModal(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    dispatch(clearSelectedUser());
  };

  const handleRoleChange = (userId, newRole) => {
    dispatch(updateUserRole({ id: userId, role: newRole }));
    toast.success(`Role updated to ${newRole}`);
    setActiveRoleDropdown(null);
  };

  const handleToggleVerification = (userId) => {
    dispatch(toggleUserVerification(userId));
    toast.success('Verification status toggled');
  };

  const handleDelete = (userId) => {
    dispatch(deleteUserAdmin(userId));
    toast.success('User deleted successfully');
    setShowDeleteConfirm(null);
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Customers</h1>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.length} {filtered.length === 1 ? 'customer' : 'customers'} found
          </p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="admin">Admins</option>
          </select>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 w-full sm:w-72"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left">Customer</th>
                  <th className="px-6 py-3 text-left">Email</th>
                  <th className="px-6 py-3 text-left">Joined</th>
                  <th className="px-6 py-3 text-left">Verified</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img src={u.avatar} alt={u.name} className="w-9 h-9 rounded-xl object-cover" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                            <span className="text-sm font-black text-indigo-500">
                              {u.name?.charAt(0)?.toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-slate-900 block">{u.name}</span>
                          {u.phone && (
                            <span className="text-[10px] text-slate-400 font-medium">{u.phone}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">{u.email}</td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">
                      {new Date(u.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleVerification(u._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase cursor-pointer transition-all hover:scale-105 ${
                          u.isVerified
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                        }`}
                        title={u.isVerified ? 'Click to unverify' : 'Click to verify'}
                      >
                        {u.isVerified ? (
                          <BadgeCheck className="w-3 h-3" />
                        ) : (
                          <BadgeX className="w-3 h-3" />
                        )}
                        {u.isVerified ? 'Verified' : 'Unverified'}
                      </button>
                    </td>
                    <td className="px-6 py-4 relative">
                      <button
                        onClick={() =>
                          setActiveRoleDropdown(activeRoleDropdown === u._id ? null : u._id)
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase cursor-pointer transition-all hover:scale-105 ${
                          u.role === 'admin'
                            ? 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {u.role === 'admin' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <Shield className="w-3 h-3" />
                        )}
                        {u.role}
                        <ChevronDown className="w-3 h-3" />
                      </button>

                      {/* Role Dropdown */}
                      {activeRoleDropdown === u._id && (
                        <div className="absolute z-20 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-32">
                          {['customer', 'admin'].map((r) => (
                            <button
                              key={r}
                              onClick={() => handleRoleChange(u._id, r)}
                              className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-slate-50 capitalize ${
                                u.role === r ? 'text-indigo-600' : 'text-slate-600'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* View Details */}
                        <button
                          onClick={() => handleViewDetails(u._id)}
                          className="p-2 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => setShowDeleteConfirm(u._id)}
                          className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 font-semibold text-sm">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-xl animate-[scaleUp_0.2s_ease-out]">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-7 h-7 text-rose-500" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 mb-2">Delete Customer?</h3>
              <p className="text-sm text-slate-500 mb-6">
                This action cannot be undone. The user account and all associated data will be permanently removed.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(showDeleteConfirm)}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {showDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full mx-4 shadow-xl overflow-hidden max-h-[90vh] flex flex-col animate-[scaleUp_0.2s_ease-out]">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-extrabold text-slate-900">Customer Details</h2>
              <button
                onClick={handleCloseDetails}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {userLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                </div>
              ) : selectedUser ? (
                <>
                  {/* Profile Summary */}
                  <div className="flex items-center gap-4">
                    {selectedUser.avatar ? (
                      <img
                        src={selectedUser.avatar}
                        alt={selectedUser.name}
                        className="w-16 h-16 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-200 flex items-center justify-center">
                        <span className="text-2xl font-black text-indigo-600">
                          {selectedUser.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">{selectedUser.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            selectedUser.role === 'admin'
                              ? 'bg-violet-50 text-violet-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {selectedUser.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            selectedUser.isVerified
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {selectedUser.isVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">Email</p>
                        <p className="text-sm font-semibold text-slate-700">{selectedUser.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">Phone</p>
                        <p className="text-sm font-semibold text-slate-700">
                          {selectedUser.phone || 'Not provided'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">Joined</p>
                        <p className="text-sm font-semibold text-slate-700">
                          {new Date(selectedUser.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-400">Address</p>
                        <p className="text-sm font-semibold text-slate-700">
                          {selectedUser.address?.street
                            ? `${selectedUser.address.street}, ${selectedUser.address.city || ''}`
                            : 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  {selectedUserStats && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl text-center">
                        <ShoppingBag className="w-6 h-6 text-indigo-500 mx-auto mb-1" />
                        <p className="text-2xl font-extrabold text-indigo-700">
                          {selectedUserStats.totalOrders}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-indigo-400 mt-0.5">
                          Total Orders
                        </p>
                      </div>
                      <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl text-center">
                        <DollarSign className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        <p className="text-2xl font-extrabold text-emerald-700">
                          {formatCurrency(selectedUserStats.totalSpent)}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-emerald-400 mt-0.5">
                          Total Spent
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Recent Orders */}
                  {selectedUserOrders.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">
                        Recent Orders
                      </h4>
                      <div className="space-y-2">
                        {selectedUserOrders.slice(0, 5).map((order) => (
                          <div
                            key={order._id}
                            className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                          >
                            <div className="flex items-center gap-3">
                              <Package className="w-4 h-4 text-slate-400" />
                              <div>
                                <p className="text-xs font-bold text-slate-700">
                                  #{order._id.slice(-8).toUpperCase()}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {new Date(order.createdAt).toLocaleDateString('en-GB', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-slate-800">
                                {formatCurrency(order.totalAmount)}
                              </p>
                              <span
                                className={`text-[10px] font-extrabold uppercase ${
                                  order.status === 'Delivered'
                                    ? 'text-emerald-600'
                                    : order.status === 'Cancelled'
                                    ? 'text-rose-500'
                                    : 'text-amber-500'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-center py-8 text-slate-400">User not found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Customers;
