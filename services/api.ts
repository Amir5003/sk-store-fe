import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuthStore } from '@/stores/authStore';

// API Configuration
const ENV = process.env.NEXT_PUBLIC_ENV || 'local';
const API_URLS = {
  local: process.env.NEXT_PUBLIC_API_URL_LOCAL || 'http://localhost:5001/api',
  prod: process.env.NEXT_PUBLIC_API_URL_PROD || 'https://skstore-be.onrender.com/api',
};

const API_URL = API_URLS[ENV as keyof typeof API_URLS];

console.log(`🌐 API Environment: ${ENV}`);
console.log(`🔗 API URL: ${API_URL}`);

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add Authorization header with access token
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    // Set Content-Type to application/json by default, unless it's FormData
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // For blob responses, return the full response
    if (response.config.responseType === 'blob') {
      return response;
    }
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't retry refresh for these endpoints
    const skipRefreshEndpoints = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
    const shouldSkipRefresh = skipRefreshEndpoints.some(endpoint => 
      originalRequest.url?.includes(endpoint)
    );

    if (shouldSkipRefresh) {
      isRefreshing = false;
      
      // Clear auth state only if it's a refresh failure
      if (originalRequest.url?.includes('/auth/refresh')) {
        processQueue(error, null);
        if (typeof window !== 'undefined') {
          useAuthStore.getState().clearAuth();
          localStorage.removeItem('auth-storage');
        }
      }
      
      return Promise.reject(error.response?.data || error);
    }

    // If error is 401 and we haven't retried yet, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => {
          return api(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }
        
        const response = await api.post('/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = response.data || response;
        
        // Store new tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
        
        isRefreshing = false;
        processQueue(null, accessToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed
        isRefreshing = false;
        processQueue(refreshError, null);
        
        // Clear auth state
        if (typeof window !== 'undefined') {
          useAuthStore.getState().clearAuth();
          
          localStorage.removeItem('auth-storage');
          
          // Show session expired message
          toast.error('Your session has expired. Please login again.');
          
          // Redirect based on context
          const currentPath = window.location.pathname;
          if (!currentPath.includes('/auth/')) {
            // If in shop context, redirect to shop account page
            if (currentPath.includes('/shop/')) {
              const shopSlugMatch = currentPath.match(/\/shop\/([^\/]+)/);
              if (shopSlugMatch) {
                const shopSlug = shopSlugMatch[1];
                setTimeout(() => {
                  window.location.href = `/shop/${shopSlug}/account`;
                }, 1000);
                return;
              }
            }
            // Default: redirect to main login
            setTimeout(() => {
              window.location.href = '/auth/login';
            }, 1000);
          }
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;
