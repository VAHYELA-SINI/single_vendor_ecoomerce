import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchCartDB, 
  removeFromCartLocal, 
  removeFromCartDB, 
  updateQuantityLocal, 
  updateQuantityDB,
  selectCartPrices 
} from '../store/slices/cartSlice.js';
import { Plus, Minus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { toast } from 'react-toastify';

export const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { cartItems, loading } = useSelector((state) => state.cart);
  const { itemsPrice, taxPrice, shippingPrice, totalPrice } = useSelector(selectCartPrices);

  useEffect(() => {
    if (user) {
      dispatch(fetchCartDB());
    }
  }, [dispatch, user]);

  const handleRemove = (productId, variant) => {
    if (user) {
      dispatch(removeFromCartDB({ productId, variant }));
    } else {
      dispatch(removeFromCartLocal({ productId, variant }));
    }
    toast.success('Item removed from cart');
  };

  const handleQuantityChange = (productId, variant, currentQty, stock, direction) => {
    let newQty = direction === 'inc' ? currentQty + 1 : currentQty - 1;
    
    if (newQty <= 0) return;
    if (newQty > stock) {
      toast.error(`Only ${stock} items left in stock`);
      return;
    }

    if (user) {
      dispatch(updateQuantityDB({ productId, variant, quantity: newQty }));
    } else {
      dispatch(updateQuantityLocal({ productId, variant, quantity: newQty }));
    }
  };

  const handleCheckoutRedirect = () => {
    if (cartItems.length === 0) return;
    if (!user) {
      toast.info('Please log in to proceed to checkout');
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    } else {
      navigate('/checkout');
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
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Shopping Cart</h1>
        <p className="text-slate-500 text-sm mt-1">Review your items before proceeding to payment</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full">
            <ShoppingBag className="w-12 h-12" />
          </div>
          <span className="text-slate-400 text-sm font-semibold">Your shopping cart is currently empty</span>
          <Link to="/shop" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-colors shadow-sm">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* ITEMS LIST */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, i) => {
              const product = item.product;
              if (!product) return null;
              
              const activePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
              
              return (
                <div key={i} className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm relative group">
                  {/* Image */}
                  <img
                    src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=150'}
                    alt={product.name}
                    className="w-20 h-20 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                  />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${product._id}`} className="hover:text-indigo-600 transition-colors">
                      <h3 className="font-bold text-sm text-slate-800 truncate">{product.name}</h3>
                    </Link>
                    {item.variant && (
                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">Variant: {item.variant}</p>
                    )}
                    <span className="text-slate-900 font-bold text-sm block mt-1">{formatCurrency(activePrice)}</span>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 flex-shrink-0">
                    <button
                      onClick={() => handleQuantityChange(product._id, item.variant, item.quantity, product.stock, 'dec')}
                      className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-bold text-slate-800 w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(product._id, item.variant, item.quantity, product.stock, 'inc')}
                      className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemove(product._id, item.variant)}
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors flex-shrink-0"
                    title="Remove Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}

            <Link to="/shop" className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              <ArrowLeft className="w-4 h-4 mr-1" /> Continue Shopping
            </Link>
          </div>

          {/* SUMMARY CARD */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-800">Order Summary</h2>

            <div className="space-y-3 text-xs text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pb-3">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-800">{formatCurrency(itemsPrice)}</span>
              </div>
              <div className="flex justify-between pt-3 pb-3">
                <span>Estimated Tax (7.5%)</span>
                <span className="font-bold text-slate-800">{formatCurrency(taxPrice)}</span>
              </div>
              <div className="flex justify-between pt-3 pb-3">
                <span>Shipping Cost</span>
                <span className="font-bold text-slate-800">{shippingPrice === 0 ? 'FREE' : formatCurrency(shippingPrice)}</span>
              </div>
              <div className="flex justify-between pt-3 text-sm text-slate-900 font-extrabold">
                <span>Estimated Total</span>
                <span className="text-indigo-600 text-base">{formatCurrency(totalPrice)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutRedirect}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3.5 text-sm transition-all shadow-sm shadow-indigo-600/10"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
