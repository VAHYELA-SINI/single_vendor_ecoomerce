import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const initialState = {
  categories: [],
  loading: false,
  error: null,
  success: false
};

// Async Thunks
export const fetchCategories = createAsyncThunk('categories/fetchAll', async (_, thunkAPI) => {
  try {
    const response = await axios.get(`${API_URL}/categories`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const createCategoryAdmin = createAsyncThunk('categories/createAdmin', async (formData, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.post(`${API_URL}/categories`, formData, {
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

export const updateCategoryAdmin = createAsyncThunk('categories/updateAdmin', async ({ id, formData }, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.put(`${API_URL}/categories/${id}`, formData, {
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

export const deleteCategoryAdmin = createAsyncThunk('categories/deleteAdmin', async (id, thunkAPI) => {
  try {
    const token = thunkAPI.getState().auth.accessToken;
    const response = await axios.delete(`${API_URL}/categories/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return { id, data: response.data };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    clearCategoryError: (state) => {
      state.error = null;
    },
    clearCategorySuccess: (state) => {
      state.success = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.categories;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Category
      .addCase(createCategoryAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategoryAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.categories.push(action.payload.category);
      })
      .addCase(createCategoryAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Category
      .addCase(updateCategoryAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategoryAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.categories = state.categories.map(c => c._id === action.payload.category._id ? action.payload.category : c);
      })
      .addCase(updateCategoryAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Category
      .addCase(deleteCategoryAdmin.fulfilled, (state, action) => {
        state.categories = state.categories.filter(c => c._id !== action.payload.id);
        state.success = true;
      });
  }
});

export const { clearCategoryError, clearCategorySuccess } = categorySlice.actions;
export default categorySlice.reducer;
