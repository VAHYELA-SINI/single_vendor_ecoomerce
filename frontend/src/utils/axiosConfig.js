import axios from 'axios';
import store from '../store/index.js';
import { logoutUser, updateTokens } from '../store/slices/authSlice.js';

const configureAxiosInterceptors = () => {
  axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // Check if error is 401 Unauthorized and request has not been retried yet
      if (
        error.response &&
        error.response.status === 401 &&
        !originalRequest._retry
      ) {
        // Prevent infinite loops on auth endpoints
        const isAuthRequest =
          originalRequest.url.includes('/auth/login') ||
          originalRequest.url.includes('/auth/register') ||
          originalRequest.url.includes('/auth/refresh-token');

        if (!isAuthRequest) {
          originalRequest._retry = true;
          const state = store.getState();
          const rToken = state.auth.refreshToken || localStorage.getItem('refreshToken');

          if (rToken) {
            try {
              const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
              
              // Call API to refresh token
              const response = await axios.post(`${API_URL}/auth/refresh-token`, {
                refreshToken: rToken
              });

              if (response.data.success) {
                const { accessToken, refreshToken: newRefreshToken } = response.data;

                // Save new tokens to localStorage
                localStorage.setItem('accessToken', accessToken);
                localStorage.setItem('refreshToken', newRefreshToken);

                // Update Redux Store
                store.dispatch(updateTokens({ accessToken, refreshToken: newRefreshToken }));

                // Update auth header for retried request
                originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;

                // Retry original request
                return axios(originalRequest);
              }
            } catch (refreshError) {
              console.error('Refresh token failed:', refreshError);
              // Refresh token is expired or invalid, log out the user
              store.dispatch(logoutUser());
            }
          } else {
            // No refresh token available, log out
            store.dispatch(logoutUser());
          }
        }
      }
      return Promise.reject(error);
    }
  );
};

export default configureAxiosInterceptors;
