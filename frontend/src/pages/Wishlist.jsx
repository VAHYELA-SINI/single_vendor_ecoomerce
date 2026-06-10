import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist } from '../store/slices/wishlistSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import { Heart, ShoppingBag } from 'lucide-react';

export const Wishlist = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { wishlistItems, loading } = useSelector((state) => state.wishlist);

  useEffect(() => {
    if (user) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Wishlist</h1>
        <p className="text-slate-500 text-sm mt-1">Saved items you want to keep track of</p>
      </div>

      {!user ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full">
            <Heart className="w-12 h-12" />
          </div>
          <span className="text-slate-400 text-sm font-semibold">Please log in to view your wishlist</span>
          <Link to="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-colors shadow-sm">
            Sign In
          </Link>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full">
            <Heart className="w-12 h-12" />
          </div>
          <span className="text-slate-400 text-sm font-semibold">Your wishlist is currently empty</span>
          <Link to="/shop" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6 py-3 text-xs transition-colors shadow-sm">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {wishlistItems.map((prod) => (
            <ProductCard key={prod._id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
