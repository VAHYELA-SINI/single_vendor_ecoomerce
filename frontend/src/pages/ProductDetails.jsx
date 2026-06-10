import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductDetails, fetchRelatedProducts, submitProductReview } from '../store/slices/productSlice.js';
import { addToCartLocal, addToCartDB } from '../store/slices/cartSlice.js';
import { addToWishlist, removeFromWishlist } from '../store/slices/wishlistSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import { Star, Heart, ShoppingCart, Plus, Minus, Send, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';

export const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct: product, relatedProducts, loading, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { wishlistItems } = useSelector((state) => state.wishlist);

  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});

  // Review Form States
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewsList, setReviewsList] = useState([]);

  useEffect(() => {
    dispatch(fetchProductDetails(id));
    dispatch(fetchRelatedProducts(id));
    setQuantity(1);
    setSelectedVariants({});
  }, [dispatch, id]);

  useEffect(() => {
    if (product) {
      setActiveImage(product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500');
      
      // Load reviews if available (using simple api fetch if we want, or we can fetch them separately.
      // Let's create an inline thunk or simple Axios request to load reviews)
      const fetchReviews = async () => {
        try {
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
          const response = await fetch(`${API_URL}/reviews/product/${product._id}`);
          const data = await response.json();
          if (data.success) {
            setReviewsList(data.reviews);
          }
        } catch (err) {
          console.error(err);
        }
      };
      fetchReviews();

      // Initialize variant selectors with first options
      if (product.variants && product.variants.length > 0) {
        const initialVars = {};
        product.variants.forEach(v => {
          if (v.options && v.options.length > 0) {
            initialVars[v.name] = v.options[0];
          }
        });
        setSelectedVariants(initialVars);
      }
    }
  }, [product]);

  const isWishlisted = wishlistItems.some((item) => item._id === product?._id);

  const handleWishlistToggle = () => {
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

  const handleVariantChange = (vName, option) => {
    setSelectedVariants(prev => ({
      ...prev,
      [vName]: option
    }));
  };

  const handleQuantityIncrease = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const handleQuantityDecrease = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (product.stock === 0) {
      toast.error('Out of stock');
      return;
    }

    // Format variant description e.g. "Color: Red, Size: M"
    const variantDesc = Object.entries(selectedVariants)
      .map(([name, opt]) => `${name}: ${opt}`)
      .join(', ');

    if (user) {
      dispatch(addToCartDB({ productId: product._id, quantity, variant: variantDesc }));
    } else {
      dispatch(addToCartLocal({ product, quantity, variant: variantDesc }));
    }
    toast.success(`${product.name} added to cart!`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!commentInput.trim()) {
      toast.error('Please write a comment');
      return;
    }

    const reviewRes = await dispatch(submitProductReview({
      productId: product._id,
      rating: ratingInput,
      comment: commentInput
    }));

    if (reviewRes.payload?.success) {
      toast.success('Review submitted successfully!');
      setCommentInput('');
      
      // Reload reviews
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/reviews/product/${product._id}`);
      const data = await response.json();
      if (data.success) {
        setReviewsList(data.reviews);
      }
    } else {
      toast.error(reviewRes.payload || 'Failed to submit review');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(val);
  };

  if (loading && !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col items-center justify-center">
        <div className="shimmer w-20 h-20 rounded-full mb-4" />
        <div className="shimmer h-6 w-48 rounded" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500 font-semibold">
        Error loading product or product not found.
      </div>
    );
  }

  const activePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* 1. Main Details Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
        {/* Images Columns */}
        <div className="space-y-4">
          <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 relative">
            <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white text-[10px] font-extrabold px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">
                -{discountPercent}% OFF
              </span>
            )}
          </div>
          
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 bg-slate-50 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    activeImage === img ? 'border-indigo-600 shadow-sm' : 'border-slate-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configurations Columns */}
        <div className="space-y-6">
          <div>
            <span className="text-xs text-indigo-600 font-bold uppercase tracking-wider">
              {product.category?.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mt-1">
              {product.name}
            </h1>
            
            {/* Review stars */}
            <div className="flex items-center gap-1.5 mt-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(product.ratings) ? 'fill-current' : 'text-slate-200'}`} />
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-700">{product.ratings.toFixed(1)}</span>
              <span className="text-xs text-slate-400">({product.numReviews} customer reviews)</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-end gap-3 py-3 border-y border-slate-100">
            <span className="text-slate-950 font-extrabold text-3xl leading-none">
              {formatCurrency(activePrice)}
            </span>
            {hasDiscount && (
              <span className="text-slate-400 line-through text-lg leading-none">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          {/* Stock Alerts */}
          <div>
            {product.stock === 0 ? (
              <span className="inline-flex items-center bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                <AlertTriangle className="w-4 h-4 mr-1.5" /> Out of Stock / Sold Out
              </span>
            ) : product.stock < 5 ? (
              <span className="inline-flex items-center bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                <AlertTriangle className="w-4 h-4 mr-1.5" /> Only {product.stock} units left in stock!
              </span>
            ) : (
              <span className="inline-flex items-center bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          {/* Product description */}
          <p className="text-slate-600 text-sm leading-relaxed">
            {product.description}
          </p>

          {/* Variants Selectors */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              {product.variants.map((v) => (
                <div key={v.name} className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">{v.name}</span>
                  <div className="flex flex-wrap gap-2">
                    {v.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleVariantChange(v.name, opt)}
                        className={`px-4 py-2 border rounded-xl text-xs font-semibold transition-all ${
                          selectedVariants[v.name] === opt
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-sm'
                            : 'border-slate-200 hover:border-slate-400 text-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity and Actions */}
          {product.stock > 0 && (
            <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-slate-100">
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                <button onClick={handleQuantityDecrease} className="p-3 text-slate-500 hover:text-slate-800 transition-colors">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-800 w-12 text-center">{quantity}</span>
                <button onClick={handleQuantityIncrease} className="p-3 text-slate-500 hover:text-slate-800 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-8 py-3.5 text-sm transition-all flex items-center shadow-md shadow-indigo-600/15"
              >
                <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
              </button>

              <button
                onClick={handleWishlistToggle}
                className={`p-3.5 border rounded-xl shadow-sm transition-all ${
                  isWishlisted ? 'border-rose-200 bg-rose-50 text-rose-500' : 'border-slate-200 hover:border-slate-400 text-slate-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Reviews Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
        {/* Left column: Overview & Form */}
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Customer Reviews</h2>
            <p className="text-slate-500 text-xs mt-0.5">Average score and reviews from buyers</p>
          </div>

          <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl">
            <div className="text-center">
              <span className="text-4xl font-extrabold text-slate-900">{product.ratings.toFixed(1)}</span>
              <span className="text-slate-400 text-xs block mt-1">out of 5</span>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex text-amber-400 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(product.ratings) ? 'fill-current' : 'text-slate-200'}`} />
                ))}
              </div>
              <p className="text-xs text-slate-500">Based on {product.numReviews} ratings</p>
            </div>
          </div>

          {/* Add Review Form */}
          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4 border-t border-slate-100 pt-6">
              <h3 className="font-bold text-sm text-slate-800">Write a Review</h3>
              
              {/* Rating picker */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-500">Rating</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      onClick={() => setRatingInput(stars)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-6 h-6 ${stars <= ratingInput ? 'text-amber-400 fill-current' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500">Review Message</span>
                <textarea
                  rows="4"
                  placeholder="Share your experience..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:ring-indigo-500 rounded-xl focus:outline-none focus:ring-2 focus:bg-white text-xs p-3 text-slate-800 transition-all"
                />
              </div>

              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-5 py-2.5 text-xs transition-all flex items-center shadow-sm"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" /> Submit Review
              </button>
            </form>
          ) : (
            <div className="p-5 border border-slate-100 rounded-2xl text-center text-xs text-slate-500">
              Please <Link to="/login" className="text-indigo-600 font-semibold">login</Link> to write a review.
            </div>
          )}
        </div>

        {/* Right column: Reviews List */}
        <div className="lg:col-span-2 space-y-6 max-h-[500px] overflow-y-auto pr-2">
          {reviewsList.map((rev) => (
            <div key={rev._id} className="border-b border-slate-100 pb-5 last:border-b-0 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-slate-800">{rev.userName}</h4>
                  <div className="flex text-amber-400 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`} />
                    ))}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "{rev.comment}"
              </p>
            </div>
          ))}

          {reviewsList.length === 0 && (
            <div className="text-center py-10 text-xs text-slate-400">
              No reviews yet for this product. Be the first to review!
            </div>
          )}
        </div>
      </div>

      {/* 3. Related Products Section */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Related Products</h2>
          <p className="text-sm text-slate-500 mt-1">Similar items you might like</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {relatedProducts.map((prod) => (
            <ProductCard key={prod._id} product={prod} />
          ))}
          {relatedProducts.length === 0 && (
            <div className="col-span-full text-center py-8 text-slate-400 text-xs font-semibold">
              No related products found.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
