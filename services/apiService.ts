import api from './api';

// Auth APIs
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data: any) => api.put('/auth/password', data),
  refresh: () => api.post('/auth/refresh'),
};

// Product APIs
export const productAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  getCategories: () => api.get('/products/categories/list'),
  
  // Admin
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  toggleStatus: (id: string) => api.patch(`/products/${id}/toggle-active`),
};

// Cart APIs
export const cartAPI = {
  get: () => api.get('/cart'),
  addItem: (data: any) => api.post('/cart/items', data),
  updateItem: (productId: string, data: any) => api.put(`/cart/items/${productId}`, data),
  removeItem: (productId: string) => api.delete(`/cart/items/${productId}`),
  clear: () => api.delete('/cart'),
};

// Order APIs
export const orderAPI = {
  create: (data: any) => api.post('/orders', data),
  getMyOrders: (params?: any) => api.get('/orders', { params }),
  getAll: (params?: any) => api.get('/admin/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string, data: any) => api.patch(`/orders/${id}/cancel`, data),
  updateStatus: (id: string, status: string) => api.patch(`/admin/orders/${id}/status`, { status }),
  downloadInvoice: async (id: string) => {
    const response = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
    return response.data;
  },
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: any) => api.put('/users/password', data),
  addAddress: (data: any) => api.post('/users/addresses', data),
  updateAddress: (addressId: string, data: any) => api.put(`/users/addresses/${addressId}`, data),
  deleteAddress: (addressId: string) => api.delete(`/users/addresses/${addressId}`),
  getOrderHistory: () => api.get('/users/orders'),
  
  // Admin
  getAll: (params?: any) => api.get('/admin/users', { params }),
  updateStatus: (id: string, status: string) => api.patch(`/admin/users/${id}/status`, { status }),
  updateRole: (id: string, role: string) => api.patch(`/admin/users/${id}/role`, { role }),
  delete: (id: string) => api.delete(`/admin/users/${id}`),
};

// Admin APIs
export const adminAPI = {
  // Dashboard
  getStats: () => api.get('/admin/dashboard/stats'),
  
  // Orders
  getAllOrders: (params?: any) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id: string, data: any) => api.patch(`/admin/orders/${id}/status`, data),
  
  // Users
  getAllUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  toggleUserBlock: (id: string) => api.patch(`/admin/users/${id}/block`),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  
  // Audit logs
  getAuditLogs: (params?: any) => api.get('/admin/audit-logs', { params }),
};
