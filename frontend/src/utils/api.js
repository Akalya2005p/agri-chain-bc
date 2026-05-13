import axios from 'axios';

const api = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('agrichain_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

// Batch APIs
export const batchAPI = {
  getMyBatches: () => api.get('/api/batches'),
  getBatch: (id) => api.get(`/api/batches/${id}`),
  createBatch: (data) => api.post('/api/batches', data),
  transferBatch: (id, data) => api.put(`/api/batches/${id}/transfer`, data),
  updatePrice: (id, price) => api.put(`/api/batches/${id}/price`, { price }),
  getAvailable: () => api.get('/api/batches/retailer/available'),
  verifyBatch: (batchId) => api.get(`/api/batches/verify/${batchId}`),
};

// Order APIs
export const orderAPI = {
  placeOrder: (data) => api.post('/api/orders', data),
  getOrders: () => api.get('/api/orders'),
  getOrder: (id) => api.get(`/api/orders/${id}`),
  updateStatus: (id, status, note) => api.put(`/api/orders/${id}/status`, { status, note }),
};

// User APIs
export const userAPI = {
  getByRole: (role) => api.get(`/api/users/by-role/${role}`),
};

// Blockchain APIs
export const blockchainAPI = {
  record: (data) => api.post('/api/blockchain/record', data),
  verify: (batchId) => api.get(`/api/blockchain/verify/${batchId}`),
};

// Admin APIs
export const adminAPI = {
  getStats: () => api.get('/api/admin/stats'),
  getUsers: () => api.get('/api/admin/users'),
  toggleUser: (id) => api.put(`/api/admin/users/${id}/toggle`),
  getOrders: () => api.get('/api/admin/orders'),
  getBatches: () => api.get('/api/batches/all'),
};
