import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';
import { store } from './store/index.js';
import App from './App.jsx';
import configureAxiosInterceptors from './utils/axiosConfig.js';

// Initialize global Axios interceptors for token refresh handling
configureAxiosInterceptors();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <ToastContainer
          position="top-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
          draggable
          pauseOnHover
          theme="light"
          toastClassName="text-sm font-semibold"
        />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
