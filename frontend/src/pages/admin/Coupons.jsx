import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCouponsAdmin,
  createCouponAdmin,
  deleteCouponAdmin,
  updateCouponAdmin,
} from '../../store/slices/adminSlice.js';
import { toast } from 'react-toastify';
import { Plus, Trash2, Pencil, Tag, X } from 'lucide-react';

const EMPTY_FORM = {
  code: '',
  discount: '',
  discountType: 'percentage',
  maxUsage: '',
  expiryDate: '',
  minimumOrderAmount: '',
};

export const Coupons = () => {
  const dispatch = useDispatch();
  const { coupons, loading } = useSelector((state) => state.admin);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchCouponsAdmin());
  }, [dispatch]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon._id);
    setForm({
      code: coupon.code,
      discount: coupon.discount,
      discountType: coupon.discountType,
      maxUsage: coupon.maxUsage ?? '',
      expiryDate: coupon.expiryDate ? coupon.expiryDate.substring(0, 10) : '',
      minimumOrderAmount: coupon.minimumOrderAmount ?? '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      discount: Number(form.discount),
      maxUsage: form.maxUsage !== '' ? Number(form.maxUsage) : undefined,
      minimumOrderAmount: form.minimumOrderAmount !== '' ? Number(form.minimumOrderAmount) : undefined,
    };
    const action = editing
      ? updateCouponAdmin({ id: editing, couponData: payload })
      : createCouponAdmin(payload);
    const result = await dispatch(action);
    setSaving(false);
    if (result.payload?.success || result.meta?.requestStatus === 'fulfilled') {
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
      setShowModal(false);
    } else {
      toast.error(result.payload || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    const result = await dispatch(deleteCouponAdmin(id));
    if (result.payload?.success || result.meta?.requestStatus === 'fulfilled') {
      toast.success('Coupon deleted');
    } else {
      toast.error('Failed to delete coupon');
    }
  };

  const isExpired = (date) => date && new Date(date) < new Date();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Coupons</h1>
          <p className="text-slate-500 text-sm mt-1">Create and manage discount coupons</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg hover:shadow-indigo-200/80 hover:from-indigo-700 hover:to-violet-700 transition-all"
        >
          <Plus className="w-4 h-4" /> New Coupon
        </button>
      </div>

      {/* Coupon Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {coupons?.map((c) => (
          <div
            key={c._id}
            className={`relative bg-white rounded-2xl p-5 border shadow-sm space-y-3 overflow-hidden ${isExpired(c.expiryDate) ? 'opacity-60 border-rose-200' : 'border-slate-100'}`}
          >
            {isExpired(c.expiryDate) && (
              <span className="absolute top-3 right-3 text-[9px] font-extrabold uppercase bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full">Expired</span>
            )}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Tag className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="font-mono font-extrabold text-slate-900 text-lg tracking-widest">{c.code}</p>
                <p className="text-xs text-slate-500 font-semibold">
                  {c.discount}{c.discountType === 'percentage' ? '%' : ' NGN'} off
                  {c.minimumOrderAmount ? ` on min. ₦${c.minimumOrderAmount.toLocaleString()}` : ''}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 text-xs gap-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Usage</span>
                <span className="font-bold text-slate-700">{c.usedCount ?? 0} / {c.maxUsage ?? '∞'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Expires</span>
                <span className="font-bold text-slate-700">{c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : '—'}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => openEdit(c)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-all">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(c._id)} className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {!loading && (!coupons || coupons.length === 0) && (
          <div className="col-span-3 text-center py-16 text-slate-400 text-sm font-semibold">No coupons found. Create your first one!</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100"><X className="w-4 h-4 text-slate-500" /></button>
            <h2 className="text-xl font-extrabold text-slate-900 mb-6">{editing ? 'Edit Coupon' : 'Create Coupon'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Coupon Code</label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    placeholder="e.g. SAVE20"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Discount Type</label>
                  <select
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Discount Value</label>
                  <input
                    required type="number" min="0"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    placeholder="e.g. 20"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Min. Order (₦)</label>
                  <input
                    type="number" min="0"
                    value={form.minimumOrderAmount}
                    onChange={(e) => setForm({ ...form, minimumOrderAmount: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Max Usage</label>
                  <input
                    type="number" min="0"
                    value={form.maxUsage}
                    onChange={(e) => setForm({ ...form, maxUsage: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    placeholder="Leave blank = unlimited"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Expiry Date</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>
              <button
                type="submit" disabled={saving}
                className="w-full py-3 mt-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold rounded-xl shadow-lg hover:from-indigo-700 hover:to-violet-700 transition-all text-sm"
              >
                {saving ? 'Saving...' : editing ? 'Update Coupon' : 'Create Coupon'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
