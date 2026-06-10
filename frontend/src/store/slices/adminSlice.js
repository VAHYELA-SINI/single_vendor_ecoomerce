import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  metrics: {
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0
  },
  recentOrders: [],
  monthlySales: [],
  topProducts: [],
  customerGrowth: [],
  users: [],
  selectedUser: null,
  selectedUserStats: null,
  selectedUserOrders: [],
  coupons: [],
  loading: false,
  userLoading: false,
  error: null,
  success: false
};

// Async Thunks
export const fetchDashboardMetrics = createAsyncThunk('admin/fetchMetrics', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchAllUsers = createAsyncThunk('admin/fetchAllUsers', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchUserDetails = createAsyncThunk('admin/fetchUserDetails', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchUserOrders = createAsyncThunk('admin/fetchUserOrders', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/users/${id}/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateUserRole = createAsyncThunk('admin/updateUserRole', async ({ id, role }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/users/${id}/role`, { role }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const toggleUserVerification = createAsyncThunk('admin/toggleUserVerification', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/users/${id}/verify`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { id, ...response.data };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const deleteUserAdmin = createAsyncThunk('admin/deleteUser', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    await axios.delete(`${API_URL}/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { id };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

// Coupons Admin Thunks
export const fetchCouponsAdmin = createAsyncThunk('admin/fetchCoupons', async (_, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.get(`${API_URL}/coupons`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const createCouponAdmin = createAsyncThunk('admin/createCoupon', async (couponData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/coupons`, couponData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateCouponAdmin = createAsyncThunk('admin/updateCoupon', async ({ id, couponData }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/coupons/${id}`, couponData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const deleteCouponAdmin = createAsyncThunk('admin/deleteCoupon', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.delete(`${API_URL}/coupons/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { id, data: response.data };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
    clearAdminSuccess: (state) => {
      state.success = false;
    },
    clearSelectedUser: (state) => {
      state.selectedUser = null;
      state.selectedUserStats = null;
      state.selectedUserOrders = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Dashboard Metrics
      .addCase(fetchDashboardMetrics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.loading = false;
        state.metrics = action.payload.metrics;
        state.recentOrders = action.payload.recentOrders;
        state.monthlySales = action.payload.monthlySales;
        state.topProducts = action.payload.topProducts;
        state.customerGrowth = action.payload.customerGrowth;
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch All Users
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch User Details
      .addCase(fetchUserDetails.pending, (state) => {
        state.userLoading = true;
      })
      .addCase(fetchUserDetails.fulfilled, (state, action) => {
        state.userLoading = false;
        state.selectedUser = action.payload.user;
        state.selectedUserStats = action.payload.stats;
      })
      .addCase(fetchUserDetails.rejected, (state, action) => {
        state.userLoading = false;
        state.error = action.payload;
      })
      // Fetch User Orders
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.selectedUserOrders = action.payload.orders;
      })
      // Update User Role
      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.success = true;
        const updatedUser = action.payload.user;
        state.users = state.users.map(u => u._id === updatedUser._id ? { ...u, role: updatedUser.role } : u);
      })
      .addCase(updateUserRole.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Toggle User Verification
      .addCase(toggleUserVerification.fulfilled, (state, action) => {
        state.success = true;
        const { id } = action.payload;
        const isVerified = action.payload.user.isVerified;
        state.users = state.users.map(u => u._id === id ? { ...u, isVerified } : u);
      })
      .addCase(toggleUserVerification.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete User
      .addCase(deleteUserAdmin.fulfilled, (state, action) => {
        state.success = true;
        state.users = state.users.filter(u => u._id !== action.payload.id);
      })
      .addCase(deleteUserAdmin.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Coupons list
      .addCase(fetchCouponsAdmin.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCouponsAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.coupons = action.payload.coupons;
      })
      .addCase(fetchCouponsAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Coupon
      .addCase(createCouponAdmin.fulfilled, (state, action) => {
        state.success = true;
        state.coupons.unshift(action.payload.coupon);
      })
      .addCase(createCouponAdmin.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update Coupon
      .addCase(updateCouponAdmin.fulfilled, (state, action) => {
        state.success = true;
        state.coupons = state.coupons.map(c => c._id === action.payload.coupon._id ? action.payload.coupon : c);
      })
      .addCase(updateCouponAdmin.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete Coupon
      .addCase(deleteCouponAdmin.fulfilled, (state, action) => {
        state.success = true;
        state.coupons = state.coupons.filter(c => c._id !== action.payload.id);
      });
  }
});

export const { clearAdminError, clearAdminSuccess, clearSelectedUser } = adminSlice.actions;
export default adminSlice.reducer;
