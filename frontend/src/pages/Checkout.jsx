import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { 
  selectCartPrices, 
  saveShippingAddress, 
  savePaymentMethod, 
  applyCouponCode, 
  removeCoupon 
} from '../store/slices/cartSlice.js';
import { createOrder, clearOrderSuccess } from '../store/slices/orderSlice.js';
import { toast } from 'react-toastify';
import { MapPin, CreditCard, Ticket, Loader2 } from 'lucide-react';

export const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { cartItems, shippingAddress, paymentMethod, coupon } = useSelector((state) => state.cart);
  const { itemsPrice, taxPrice, shippingPrice, discountPrice, totalPrice } = useSelector(selectCartPrices);
  const { loading: orderLoading, success: orderSuccess, paymentUrl } = useSelector((state) => state.orders);

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: shippingAddress
  });

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  useEffect(() => {
    if (orderSuccess) {
      dispatch(clearOrderSuccess());
      if (paymentUrl) {
        // Redirect to Paystack checkouts
        window.location.href = paymentUrl;
      } else {
        // COD order completed
        toast.success('Order placed successfully!');
        navigate('/payment-success?cod=true');
      }
    }
  }, [orderSuccess, paymentUrl, navigate, dispatch]);

  const handleCouponApply = async (e) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;

    setCouponLoading(true);
    const result = await dispatch(applyCouponCode({
      code: couponCodeInput.trim(),
      totalAmount: itemsPrice
    }));
    setCouponLoading(false);

    if (result.payload?.success) {
      toast.success('Coupon applied successfully!');
    } else {
      toast.error(result.payload || 'Invalid coupon code');
    }
  };

  const handleCouponRemove = () => {
    dispatch(removeCoupon());
    setCouponCodeInput('');
  };

  const onSubmit = (data) => {
    // Save shipping address locally
    dispatch(saveShippingAddress(data));

    // Compile order items format
    const formattedProducts = cartItems.map(item => ({
      product: item.product._id,
      name: item.product.name,
      price: (item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price).toString(),
      quantity: item.quantity,
      image: item.product.images?.[0] || '',
      variant: item.variant || ''
    }));

    dispatch(createOrder({
      products: formattedProducts,
      shippingAddress: data,
      paymentMethod,
      couponCode: coupon ? coupon.code : undefined
    }));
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
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Checkout</h1>
        <p className="text-slate-500 text-sm mt-1">Complete your delivery and payment details</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* SHIPPING FORM */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800">Shipping Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Street Address</label>
                <input
                  type="text"
                  placeholder="123 Shopping St"
                  {...register('street', { required: 'Street is required' })}
                  className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.street ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
                />
                {errors.street && <p className="text-xs text-rose-500 mt-1">{errors.street.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">City</label>
                <input
                  type="text"
                  placeholder="Lagos"
                  {...register('city', { required: 'City is required' })}
                  className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.city ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
                />
                {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">State / Region</label>
                <input
                  type="text"
                  placeholder="Lagos State"
                  {...register('state', { required: 'State is required' })}
                  className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.state ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
                />
                {errors.state && <p className="text-xs text-rose-500 mt-1">{errors.state.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Postal / Zip Code</label>
                <input
                  type="text"
                  placeholder="100001"
                  {...register('postalCode', { required: 'Postal Code is required' })}
                  className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.postalCode ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
                />
                {errors.postalCode && <p className="text-xs text-rose-500 mt-1">{errors.postalCode.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Country</label>
                <input
                  type="text"
                  placeholder="Nigeria"
                  {...register('country', { required: 'Country is required' })}
                  className={`w-full px-3 py-2.5 bg-slate-50 border ${errors.country ? 'border-rose-500' : 'border-slate-200'} rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs`}
                />
                {errors.country && <p className="text-xs text-rose-500 mt-1">{errors.country.message}</p>}
              </div>
            </div>
          </div>

          {/* PAYMENT METHOD SELECTOR */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800">Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => dispatch(savePaymentMethod('Paystack'))}
                className={`flex items-center justify-between p-4 border rounded-2xl text-left transition-all ${
                  paymentMethod === 'Paystack' 
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <span className="text-sm font-bold text-slate-800 block">Paystack Gateway</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Pay online via Card, Bank Transfer, USSD</span>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'Paystack' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'}`}>
                  {paymentMethod === 'Paystack' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => dispatch(savePaymentMethod('Cash on Delivery'))}
                className={`flex items-center justify-between p-4 border rounded-2xl text-left transition-all ${
                  paymentMethod === 'Cash on Delivery' 
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <span className="text-sm font-bold text-slate-800 block">Cash on Delivery</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Pay with cash upon package receipt</span>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'Cash on Delivery' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'}`}>
                  {paymentMethod === 'Cash on Delivery' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* ORDER REVIEW & COUPONS */}
        <div className="space-y-6">
          {/* Coupon Code Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-indigo-500" />
              <span className="text-sm font-bold text-slate-800">Apply Promo Code</span>
            </div>

            {coupon ? (
              <div className="flex justify-between items-center bg-indigo-50/80 p-3 rounded-xl border border-indigo-100 text-xs">
                <div>
                  <span className="font-bold text-indigo-700">{coupon.code}</span>
                  <span className="text-slate-500 ml-1.5">(-{formatCurrency(discountPrice)})</span>
                </div>
                <button
                  type="button"
                  onClick={handleCouponRemove}
                  className="text-rose-600 hover:text-rose-700 font-bold focus:outline-none"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. WELCOME10"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-xs"
                />
                <button
                  type="button"
                  onClick={handleCouponApply}
                  disabled={couponLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-4 py-2 text-xs transition-colors shadow-sm disabled:bg-slate-300"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {/* Pricing totals */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <h2 className="text-base font-bold text-slate-800">Order Totals</h2>

            <div className="space-y-3 text-xs text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pb-3">
                <span>Subtotal</span>
                <span className="font-bold text-slate-800">{formatCurrency(itemsPrice)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between pt-3 pb-3 text-rose-600">
                  <span>Discount</span>
                  <span className="font-bold">-{formatCurrency(discountPrice)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 pb-3">
                <span>Tax (7.5%)</span>
                <span className="font-bold text-slate-800">{formatCurrency(taxPrice)}</span>
              </div>
              <div className="flex justify-between pt-3 pb-3">
                <span>Shipping Cost</span>
                <span className="font-bold text-slate-800">{shippingPrice === 0 ? 'FREE' : formatCurrency(shippingPrice)}</span>
              </div>
              <div className="flex justify-between pt-3 text-sm text-slate-900 font-extrabold">
                <span>Order Total</span>
                <span className="text-indigo-600 text-base">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={orderLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3.5 text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center"
            >
              {orderLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                `Pay Now ${formatCurrency(totalPrice)}`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
