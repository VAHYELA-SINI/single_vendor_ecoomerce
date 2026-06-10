import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedProducts } from '../store/slices/productSlice.js';
import { fetchCategories } from '../store/slices/categorySlice.js';
import ProductCard from '../components/ProductCard.jsx';
import { ArrowRight, ShieldCheck, Truck, Headphones, RotateCcw } from 'lucide-react';

export const Home = () => {
  const dispatch = useDispatch();
  const { featuredProducts, loading: productsLoading } = useSelector((state) => state.products);
  const { categories, loading: categoriesLoading } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  const features = [
    { icon: Truck, title: 'Free Shipping', desc: 'On all orders above ₦20,000' },
    { icon: ShieldCheck, title: 'Secure Checkout', desc: '100% secure Paystack checkout' },
    { icon: Headphones, title: '24/7 Support', desc: 'Get support anytime you need' },
    { icon: RotateCcw, title: 'Easy Returns', desc: '7 days hassle-free return policy' }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-b-[2.5rem] py-20 px-4 sm:px-6 lg:px-8 shadow-lg">
        {/* Decorative lights */}
        <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px]" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6 text-center lg:text-left">
            <span className="inline-block bg-indigo-500/20 text-indigo-300 text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider">
              Exclusive Summer Collection
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Redefining <br />
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Premium Shopping
              </span>
            </h1>
            <p className="text-slate-300 text-base max-w-lg mx-auto lg:mx-0">
              Discover top-tier electronics, fashion, and smart home gadgets curated just for you. Seamless payments and lighting-fast delivery.
            </p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-2">
              <Link to="/shop" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full px-8 py-3.5 text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center">
                Shop Collection <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
          
          {/* Hero Banner Image */}
          <div className="relative mx-auto lg:ml-auto max-w-md w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600" 
              alt="Premium shopping banner" 
              className="w-full h-full object-cover transition-transform duration-[4000ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 p-4 glass rounded-2xl text-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Latest Release</p>
                <p className="text-sm font-bold">iPhone 15 Pro Max available now</p>
              </div>
              <Link to="/shop" className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors">
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Feature highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div key={i} className="flex items-center space-x-4 p-4 lg:px-6 first:pt-0 sm:first:pt-4 lg:first:pl-0">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl flex-shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-slate-800 font-bold text-sm">{feat.title}</h4>
                  <p className="text-slate-500 text-xs mt-0.5">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Browse Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Browse Categories</h2>
            <p className="text-sm text-slate-500 mt-1">Explore our diverse catalog of high-quality products</p>
          </div>
        </div>

        {categoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="shimmer h-36 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${encodeURIComponent(cat._id)}`}
                className="group relative h-36 rounded-2xl overflow-hidden border border-slate-100 shadow-sm flex items-end p-4 hover-scale"
              >
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent" />
                <span className="relative z-10 text-white font-bold text-sm tracking-wide sm:text-base">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 4. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">The best sellers and top rated selections</p>
          </div>
          <Link to="/shop" className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold flex items-center group">
            See All <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="shimmer w-full aspect-square rounded-2xl" />
                <div className="shimmer h-4 w-3/4 rounded" />
                <div className="shimmer h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
            {featuredProducts.length === 0 && (
              <div className="col-span-full text-center py-10 bg-slate-100 rounded-3xl text-slate-500 font-semibold">
                No featured products found. Run seed script or populate db.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
