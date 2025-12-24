import axios from 'axios';

// Create axios instance
const api = axios.create({
  // Use Vite environment variable VITE_API_URL or fallback to deployed backend API
  baseURL: import.meta.env.VITE_API_URL || 'https://kriya-quest-backend-f2ef5ddc0cc7.herokuapp.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor for authentication (if needed later)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// Authentication API
// ============================================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
};

// ============================================
// Products API
// ============================================
export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (formData) => api.post('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/products/${id}`),
  updateStatus: (id, status) => api.patch(`/products/${id}/status`, { status }),
};

// ============================================
// Orders API
// ============================================
export const ordersAPI = {
  getMyOrders: (params) => api.get('/orders/my-orders', { params }), // Customer endpoint
  getStoreOrders: (params) => api.get('/orders/store-orders', { params }),
  getAllOrders: (params) => api.get('/orders', { params }), // Admin endpoint
  getById: (id) => api.get(`/orders/${id}`),
  confirmOrder: (id, data) => api.put(`/orders/${id}/confirm`, data), // Customer confirm shipping
  updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),
};

// ============================================
// Payments API
// ============================================
export const paymentsAPI = {
  createPayment: (payload) => api.post('/payments/create', payload),
  checkStatus: (orderId) => api.get(`/payments/status/${orderId}`),
};

// ============================================
// Store API
// ============================================
export const storeAPI = {
  getAll: () => api.get('/stores'),
  getById: (id) => api.get(`/stores/${id}`),
};

// Order Status Constants
export const ORDER_STATUS = {
  WAITING_CONFIRMATION: 'waiting_confirmation',
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  READY_FOR_PICKUP: 'ready_for_pickup',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Status display mapping
export const STATUS_DISPLAY = {
  waiting_confirmation: 'Waiting Confirmation',
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  ready_for_pickup: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export default api;
