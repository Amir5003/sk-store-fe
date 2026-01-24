import api from './api';

// Auth APIs - Updated for multi-tenant
export const authAPI = {
  // Shop owner registration (creates shop + owner)
  registerOwner: (data: any) => api.post('/auth/register-owner', data),
  
  // Login now requires shopSlug
  login: (data: { email: string; password: string; shopSlug: string }) => 
    api.post('/auth/login', data),
  
  // Staff invitation (OWNER only)
  inviteStaff: (data: any) => api.post('/auth/invite-staff', data),
  
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data: any) => api.put('/auth/password', data),
  refresh: () => api.post('/auth/refresh'),
};

// Shop APIs - New for multi-tenant
export const shopAPI = {
  getMyShop: () => api.get('/shops/my-shop'),
  updateShop: (data: any) => api.put('/shops', data),
  getSettings: () => api.get('/shops/settings'),
  updateSettings: (data: any) => api.put('/shops/settings', data),
};

// Product APIs - No shopId needed (derived from JWT)
export const productAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  getCategories: () => api.get('/products/categories/list'),
  
  // Admin - Requires MANAGE_PRODUCTS permission
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  toggleStatus: (id: string) => api.patch(`/products/${id}/toggle-active`),
};

// Cart APIs - No shopId needed (derived from JWT)
export const cartAPI = {
  get: () => api.get('/cart'),
  addItem: (data: any) => api.post('/cart/items', data),
  updateItem: (productId: string, data: any) => api.put(`/cart/items/${productId}`, data),
  removeItem: (productId: string) => api.delete(`/cart/items/${productId}`),
  clear: () => api.delete('/cart'),
};

// Order APIs - No shopId needed (derived from JWT)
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

// Customer APIs - New for Phase 1
export const customerAPI = {
  getAll: (params?: any) => api.get('/customers', { params }),
  getById: (id: string) => api.get(`/customers/${id}`),
  create: (data: any) => api.post('/customers', data),
  update: (id: string, data: any) => api.put(`/customers/${id}`, data),
  delete: (id: string) => api.delete(`/customers/${id}`),
  getOrders: (id: string) => api.get(`/customers/${id}/orders`),
};

// User APIs - Updated for shop context
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: any) => api.put('/users/password', data),
  addAddress: (data: any) => api.post('/users/addresses', data),
  updateAddress: (addressId: string, data: any) => api.put(`/users/addresses/${addressId}`, data),
  deleteAddress: (addressId: string) => api.delete(`/users/addresses/${addressId}`),
  getOrderHistory: () => api.get('/users/orders'),
  
  // Admin - OWNER only
  getAll: (params?: any) => api.get('/admin/users', { params }),
  update: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch(`/admin/users/${id}/status`, { status }),
  updateRole: (id: string, role: string) => api.patch(`/admin/users/${id}/role`, { role }),
  toggleBlock: (id: string) => api.patch(`/admin/users/${id}/block`),
  delete: (id: string) => api.delete(`/admin/users/${id}`),
};

// Admin APIs - Updated for multi-tenant
export const adminAPI = {
  // Dashboard - Requires VIEW_REPORTS permission
  getStats: () => api.get('/admin/dashboard/stats'),
  
  // Orders - Requires MANAGE_ORDERS permission
  getAllOrders: (params?: any) => api.get('/admin/orders', { params }),
  updateOrderStatus: (id: string, data: any) => api.patch(`/admin/orders/${id}/status`, data),
  
  // Users - OWNER only
  getAllUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  toggleUserBlock: (id: string) => api.patch(`/admin/users/${id}/block`),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  
  // Audit logs - Requires VIEW_REPORTS permission
  getAuditLogs: (params?: any) => api.get('/admin/audit-logs', { params }),
};
