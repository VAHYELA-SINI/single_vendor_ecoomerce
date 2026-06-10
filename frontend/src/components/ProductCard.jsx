import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCartLocal, addToCartDB } from '../store/slices/cartSlice.js';
import { addToWishlist, removeFromWishlist } from '../store/slices/wishlistSlice.js';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { toast } from 'react-toastify';

export const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { wishlistItems } = useSelector((state) => state.wishlist);

  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info('Please log in to use the wishlist feature');
      return;
    }

    if (isWishlisted) {
      dispatch(removeFromWishlist(product._id));
      toast.success('Removed from wishlist');
    } else {
      dispatch(addToWishlist(product._id));
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.stock === 0) {
      toast.error('Out of stock');
      return;
    }

    if (user) {
      dispatch(addToCartDB({ productId: product._id, quantity: 1 }));
    } else {
      dispatch(addToCartLocal({ product, quantity: 1 }));
    }
    toast.success(`${product.name} added to cart!`);
  };

  const activePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : 0;

  // Format currency in Naira
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md hover-scale flex flex-col h-full">
      {/* Product Image & Badges */}
      <Link to={`/products/${product._id}`} className="relative block overflow-hidden bg-slate-50 pt-[100%]">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {hasDiscount && (
            <span className="bg-rose-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              -{discountPercent}% OFF
            </span>
          )}
          {product.featured && (
            <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Featured
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-slate-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-sm glass border-none hover:bg-rose-50 transition-colors z-10 ${isWishlisted ? 'text-rose-500 bg-rose-50' : 'text-slate-400'}`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      {/* Info & Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider mb-1 block">
            {product.category?.name || 'Category'}
          </span>
          <Link to={`/products/${product._id}`} className="block">
            <h3 className="text-slate-800 font-semibold text-sm group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Rating Display */}
          <div className="flex items-center gap-1 mt-1.5 mb-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(product.ratings) ? 'fill-current' : 'text-slate-200'}`}
                />
              ))}
            </div>
            <span className="text-[10px] text-slate-500 font-medium">({product.numReviews})</span>
          </div>
        </div>

        {/* Price & Add to Cart */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
          <div className="flex flex-col">
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through leading-none mb-0.5">
                {formatCurrency(product.price)}
              </span>
            )}
            <span className="text-slate-900 font-bold text-base leading-none">
              {formatCurrency(activePrice)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-indigo-600 text-slate-700 hover:text-white disabled:bg-slate-50 disabled:text-slate-300 disabled:cursor-not-allowed transition-all"
            title="Add to Cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
