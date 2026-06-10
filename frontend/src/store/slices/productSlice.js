import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  products: [],
  featuredProducts: [],
  relatedProducts: [],
  selectedProduct: null,
  pages: 1,
  page: 1,
  totalProducts: 0,
  loading: false,
  error: null,
  success: false
};

// Async Thunks
export const fetchProducts = createAsyncThunk('products/fetchAll', async (filters = {}, thunkAPI) => {
  try {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    const response = await axios.get(`${API_URL}/products?${params.toString()}`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchAdminProducts = createAsyncThunk('products/fetchAdmin', async (filters = {}, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    const response = await axios.get(`${API_URL}/products/admin?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchFeaturedProducts = createAsyncThunk('products/fetchFeatured', async (_, thunkAPI) => {
  try {
    const response = await axios.get(`${API_URL}/products/featured`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchProductDetails = createAsyncThunk('products/fetchDetails', async (id, thunkAPI) => {
  try {
    const response = await axios.get(`${API_URL}/products/${id}`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchRelatedProducts = createAsyncThunk('products/fetchRelated', async (id, thunkAPI) => {
  try {
    const response = await axios.get(`${API_URL}/products/${id}/related`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const createProductAdmin = createAsyncThunk('products/createAdmin', async (formData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/products`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateProductAdmin = createAsyncThunk('products/updateAdmin', async ({ id, formData }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const isMultipart = formData instanceof FormData;
    const response = await axios.put(`${API_URL}/products/${id}`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const deleteProductAdmin = createAsyncThunk('products/deleteAdmin', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.delete(`${API_URL}/products/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { id, data: response.data };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const submitProductReview = createAsyncThunk('products/submitReview', async (reviewData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/reviews`, reviewData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    // Fetch details again to refresh review items and average ratings
    thunkAPI.dispatch(fetchProductDetails(reviewData.productId));
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
    clearProductSuccess: (state) => {
      state.success = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.totalProducts = action.payload.totalProducts;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Admin Products (includes hidden)
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.totalProducts = action.payload.totalProducts;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Featured Products
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.featuredProducts = action.payload.products;
      })
      // Related Products
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload.products;
      })
      // Product Details
      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload.product;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Product Admin
      .addCase(createProductAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProductAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.products.unshift(action.payload.product);
      })
      .addCase(createProductAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Product Admin
      .addCase(updateProductAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProductAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.products = state.products.map(p => p._id === action.payload.product._id ? action.payload.product : p);
        if (state.selectedProduct?._id === action.payload.product._id) {
          state.selectedProduct = action.payload.product;
        }
      })
      .addCase(updateProductAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Product Admin
      .addCase(deleteProductAdmin.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p._id !== action.payload.id);
        state.success = true;
      })
      // Submit Review
      .addCase(submitProductReview.fulfilled, (state) => {
        state.success = true;
      })
      .addCase(submitProductReview.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});

export const { clearProductError, clearProductSuccess } = productSlice.actions;
export default productSlice.reducer;
