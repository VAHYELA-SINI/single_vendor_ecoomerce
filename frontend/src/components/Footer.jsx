import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="text-xl font-bold tracking-wider text-white">
              CANDY THRIFT
            </Link>
            <p className="text-sm text-slate-400">
              Your destination for premium pre-loved outfits, vintage clothing, and curated thrift wear. Sustainable style, handpicked with love.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-indigo-400 transition-colors">All Clothing</Link></li>
              <li><Link to="/shop?category=Vintage+Jackets+%26+Coats" className="hover:text-indigo-400 transition-colors">Jackets & Coats</Link></li>
              <li><Link to="/shop?category=Denim+%26+Pants" className="hover:text-indigo-400 transition-colors">Denim & Pants</Link></li>
              <li><Link to="/shop?category=Knitwear+%26+Sweaters" className="hover:text-indigo-400 transition-colors">Knitwear & Sweaters</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/profile" className="hover:text-indigo-400 transition-colors">My Profile</Link></li>
              <li><Link to="/orders" className="hover:text-indigo-400 transition-colors">Track Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-indigo-400 transition-colors">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-indigo-400 transition-colors">Shopping Cart</Link></li>
            </ul>
          </div>

          {/* Contact / Newsletter */}
          <div className="space-y-4">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Newsletter</h4>
            <p className="text-sm text-slate-400">Subscribe to get alert on new arrivals, vintage drops, and exclusive deals.</p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-slate-800 border border-slate-700 text-white rounded-l-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
              />
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-r-md px-4 py-2 text-sm font-semibold transition-all">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} Candy Thrift Store. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
