import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { clearCart } from './cartSlice.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  orders: [],
  orderDetails: null,
  paymentUrl: null,
  loading: false,
  error: null,
  success: false
};

// Async Thunks
export const createOrder = createAsyncThunk('orders/create', async (orderData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    // If Cash on Delivery, clear frontend cart immediately
    if (orderData.paymentMethod === 'Cash on Delivery') {
      thunkAPI.dispatch(clearCart());
    }
    
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const verifyOrderPayment = createAsyncThunk('orders/verifyPayment', async (reference, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/orders/verify-payment`, { reference }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    // Clear cart on successful checkout payment verification
    thunkAPI.dispatch(clearCart());
    
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMy', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/orders/my-orders`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchOrderDetails = createAsyncThunk('orders/fetchDetails', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchAllOrdersAdmin = createAsyncThunk('orders/fetchAllAdmin', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateOrderStatusAdmin = createAsyncThunk('orders/updateStatusAdmin', async ({ id, status }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/orders/${id}/status`, { status }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/orders/${id}/cancel`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const refundOrderAdmin = createAsyncThunk('orders/refundAdmin', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/orders/${id}/refund`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
    clearOrderSuccess: (state) => {
      state.success = false;
    },
    clearPaymentUrl: (state) => {
      state.paymentUrl = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.paymentUrl = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.orderDetails = action.payload.order;
        if (action.payload.paymentUrl) {
          state.paymentUrl = action.payload.paymentUrl;
        }
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Verify Payment
      .addCase(verifyOrderPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOrderPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.orderDetails = action.payload.order;
      })
      .addCase(verifyOrderPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // My Orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Details
      .addCase(fetchOrderDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.orderDetails = action.payload.order;
      })
      .addCase(fetchOrderDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Fetch All
      .addCase(fetchAllOrdersAdmin.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllOrdersAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders;
      })
      .addCase(fetchAllOrdersAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin Update Status
      .addCase(updateOrderStatusAdmin.fulfilled, (state, action) => {
        state.orders = state.orders.map(o => o._id === action.payload.order._id ? action.payload.order : o);
        if (state.orderDetails?._id === action.payload.order._id) {
          state.orderDetails = action.payload.order;
        }
      })
      // Cancel Order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.map(o => o._id === action.payload.order._id ? action.payload.order : o);
        if (state.orderDetails?._id === action.payload.order._id) {
          state.orderDetails = action.payload.order;
        }
        state.success = true;
      })
      // Refund Order Admin
      .addCase(refundOrderAdmin.fulfilled, (state, action) => {
        state.orders = state.orders.map(o => o._id === action.payload.order._id ? action.payload.order : o);
        if (state.orderDetails?._id === action.payload.order._id) {
          state.orderDetails = action.payload.order;
        }
      });
  }
});

export const { clearOrderError, clearOrderSuccess, clearPaymentUrl } = orderSlice.actions;
export default orderSlice.reducer;
