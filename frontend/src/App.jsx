import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserProfile } from './store/slices/authSlice.js';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { AdminSidebar } from './components/AdminSidebar.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { Loader2 } from 'lucide-react';

// ── Customer Pages (lazy loaded) ───────────────────────────────────────────
const Home           = lazy(() => import('./pages/Home.jsx'));
const Shop           = lazy(() => import('./pages/Shop.jsx'));
const ProductDetails = lazy(() => import('./pages/ProductDetails.jsx'));
const Cart           = lazy(() => import('./pages/Cart.jsx'));
const Wishlist       = lazy(() => import('./pages/Wishlist.jsx'));
const Checkout       = lazy(() => import('./pages/Checkout.jsx'));
const Orders         = lazy(() => import('./pages/Orders.jsx'));
const Profile        = lazy(() => import('./pages/Profile.jsx'));
const Login          = lazy(() => import('./pages/Login.jsx'));
const Register       = lazy(() => import('./pages/Register.jsx'));
const VerifyEmail    = lazy(() => import('./pages/VerifyEmail.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword  = lazy(() => import('./pages/ResetPassword.jsx'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess.jsx'));
const PaymentFailed  = lazy(() => import('./pages/PaymentFailed.jsx'));

// ── Admin Pages (lazy loaded) ──────────────────────────────────────────────
const Dashboard    = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminProducts = lazy(() => import('./pages/admin/Products.jsx'));
const ProductForm   = lazy(() => import('./pages/admin/ProductForm.jsx'));
const Categories    = lazy(() => import('./pages/admin/Categories.jsx'));
const AdminOrders   = lazy(() => import('./pages/admin/AdminOrders.jsx'));
const Customers     = lazy(() => import('./pages/admin/Customers.jsx'));
const Coupons       = lazy(() => import('./pages/admin/Coupons.jsx'));
const Settings      = lazy(() => import('./pages/admin/Settings.jsx'));

// ── Loader ─────────────────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
  </div>
);

// ── Admin Layout ───────────────────────────────────────────────────────────
const AdminLayout = () => (
  <div className="flex min-h-screen bg-slate-100">
    <AdminSidebar />
    <main className="flex-1 p-8 overflow-y-auto">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="products"    element={<AdminProducts />} />
          <Route path="products/new"  element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="categories"  element={<Categories />} />
          <Route path="orders"      element={<AdminOrders />} />
          <Route path="customers"   element={<Customers />} />
          <Route path="coupons"     element={<Coupons />} />
          <Route path="settings"    element={<Settings />} />
        </Routes>
      </Suspense>
    </main>
  </div>
);

// ── Customer Layout ────────────────────────────────────────────────────────
const CustomerLayout = () => (
  <>
    <Navbar />
    <main className="min-h-screen">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/shop"       element={<Shop />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-failed"  element={<PaymentFailed />} />

          {/* Protected customer routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/cart"     element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders"   element={<Orders />} />
            <Route path="/profile"  element={<Profile />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </main>
    <Footer />
  </>
);

// ── Root App ──────────────────────────────────────────────────────────────
function App() {
  const dispatch = useDispatch();
  const { accessToken } = useSelector((state) => state.auth);

  // Rehydrate user from stored token on app load
  useEffect(() => {
    if (accessToken) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, accessToken]);

  return (
    <Routes>
      {/* Admin Routes — protected, adminOnly */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route path="/admin/*" element={<AdminLayout />} />
      </Route>

      {/* Customer Routes */}
      <Route path="/*" element={<CustomerLayout />} />
    </Routes>
  );
}

export default App;
