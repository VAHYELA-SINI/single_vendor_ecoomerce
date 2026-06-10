import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Retrieve values from localStorage
const storedCartItems = localStorage.getItem('cartItems') ? JSON.parse(localStorage.getItem('cartItems')) : [];
const storedShippingAddress = localStorage.getItem('shippingAddress') 
  ? JSON.parse(localStorage.getItem('shippingAddress')) 
  : { street: '', city: '', state: '', postalCode: '', country: '' };
const storedPaymentMethod = localStorage.getItem('paymentMethod') || 'Paystack';

const initialState = {
  cartItems: storedCartItems,
  shippingAddress: storedShippingAddress,
  paymentMethod: storedPaymentMethod,
  coupon: null,
  loading: false,
  error: null
};

// Async Thunks
export const fetchCartDB = createAsyncThunk('cart/fetchDB', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    if (!token) return { cart: { items: [] } };
    const response = await axios.get(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const syncCartDB = createAsyncThunk('cart/syncDB', async (items, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    if (!token) return { cart: { items: [] } };
    const response = await axios.post(`${API_URL}/cart`, { items }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const addToCartDB = createAsyncThunk('cart/addDB', async ({ productId, quantity, variant }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/cart/add`, { productId, quantity, variant }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const removeFromCartDB = createAsyncThunk('cart/removeDB', async ({ productId, variant }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/cart/remove`, { productId, variant }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateQuantityDB = createAsyncThunk('cart/quantityDB', async ({ productId, variant, quantity }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/cart/quantity`, { productId, variant, quantity }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const applyCouponCode = createAsyncThunk('cart/applyCoupon', async ({ code, totalAmount }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await axios.post(`${API_URL}/coupons/validate`, { code, totalAmount }, config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCartLocal: (state, action) => {
      const { product, quantity, variant } = action.payload;
      const existItem = state.cartItems.find(
        x => x.product._id === product._id && x.variant === (variant || '')
      );

      if (existItem) {
        state.cartItems = state.cartItems.map(x =>
          x.product._id === existItem.product._id && x.variant === existItem.variant
            ? { ...x, quantity: x.quantity + quantity }
            : x
        );
      } else {
        state.cartItems.push({ product, quantity, variant: variant || '' });
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    removeFromCartLocal: (state, action) => {
      const { productId, variant } = action.payload;
      state.cartItems = state.cartItems.filter(
        x => !(x.product._id === productId && x.variant === (variant || ''))
      );
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    updateQuantityLocal: (state, action) => {
      const { productId, variant, quantity } = action.payload;
      state.cartItems = state.cartItems.map(x =>
        x.product._id === productId && x.variant === (variant || '')
          ? { ...x, quantity: Number(quantity) }
          : x
      );
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
      localStorage.setItem('paymentMethod', action.payload);
    },
    removeCoupon: (state) => {
      state.coupon = null;
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.coupon = null;
      localStorage.removeItem('cartItems');
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch DB Cart
      .addCase(fetchCartDB.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCartDB.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.cart?.items) {
          state.cartItems = action.payload.cart.items;
          localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        }
      })
      .addCase(fetchCartDB.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Sync DB Cart
      .addCase(syncCartDB.fulfilled, (state, action) => {
        if (action.payload.cart?.items) {
          state.cartItems = action.payload.cart.items;
          localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        }
      })
      // Add DB Cart
      .addCase(addToCartDB.fulfilled, (state, action) => {
        if (action.payload.cart?.items) {
          state.cartItems = action.payload.cart.items;
          localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        }
      })
      .addCase(addToCartDB.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Remove DB Cart
      .addCase(removeFromCartDB.fulfilled, (state, action) => {
        if (action.payload.cart?.items) {
          state.cartItems = action.payload.cart.items;
          localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        }
      })
      // Update Quantity DB
      .addCase(updateQuantityDB.fulfilled, (state, action) => {
        if (action.payload.cart?.items) {
          state.cartItems = action.payload.cart.items;
          localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        }
      })
      .addCase(updateQuantityDB.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Apply Coupon
      .addCase(applyCouponCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyCouponCode.fulfilled, (state, action) => {
        state.loading = false;
        state.coupon = action.payload;
      })
      .addCase(applyCouponCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// Helper selector to calculate checkout prices
export const selectCartPrices = (state) => {
  const cartItems = state.cart.cartItems;
  const coupon = state.cart.coupon;

  const itemsPrice = cartItems.reduce((acc, item) => {
    const activePrice = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
    return acc + Number(activePrice) * item.quantity;
  }, 0);

  const taxPrice = Math.round((itemsPrice * 0.075) * 100) / 100;
  const shippingPrice = itemsPrice > 20000 || itemsPrice === 0 ? 0 : 2000;
  
  let discountPrice = 0;
  if (coupon) {
    discountPrice = coupon.discountAmount;
  }

  const totalPrice = Math.max(0, Math.round((itemsPrice + taxPrice + shippingPrice - discountPrice) * 100) / 100);

  return {
    itemsPrice,
    taxPrice,
    shippingPrice,
    discountPrice,
    totalPrice
  };
};

export const { 
  addToCartLocal, 
  removeFromCartLocal, 
  updateQuantityLocal, 
  saveShippingAddress, 
  savePaymentMethod, 
  removeCoupon, 
  clearCart 
} = cartSlice.actions;

export default cartSlice.reducer;
