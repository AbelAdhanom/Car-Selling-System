import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/admin/auth/login', credentials),
  getMe: () => api.get('/admin/auth/me'),
  logout: () => api.post('/admin/auth/logout')
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/admin/dashboard')
};

// Cars API (Admin)
export const carsAPI = {
  getAll: (params) => api.get('/admin/cars', { params }),
  getById: (id) => api.get(`/admin/cars/${id}`),
  create: (formData) => api.post('/admin/cars', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, data) => api.put(`/admin/cars/${id}`, data),
  delete: (id) => api.delete(`/admin/cars/${id}`),
  updateAvailability: (id, availability) => api.patch(`/admin/cars/${id}/availability`, { availability }),
  uploadImages: (id, formData) => api.post(`/admin/cars/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteImage: (carId, imageId) => api.delete(`/admin/cars/${carId}/images/${imageId}`),
  setPrimaryImage: (carId, imageId) => api.patch(`/admin/cars/${carId}/images/${imageId}/primary`)
};

// Inquiries API
export const inquiriesAPI = {
  getAll: (params) => api.get('/admin/inquiries', { params }),
  updateStatus: (id, status) => api.patch(`/admin/inquiries/${id}/status`, { status }),
  delete: (id) => api.delete(`/admin/inquiries/${id}`)
};

// Bookings API
export const bookingsAPI = {
  getAll: (params) => api.get('/admin/bookings', { params }),
  getById: (id) => api.get(`/admin/bookings/${id}`),
  updateStatus: (id, data) => api.patch(`/admin/bookings/${id}/status`, data),
  delete: (id) => api.delete(`/admin/bookings/${id}`)
};

// Deals API
export const dealsAPI = {
  getAll: (params) => api.get('/admin/deals', { params }),
  getById: (id) => api.get(`/admin/deals/${id}`),
  create: (data) => api.post('/admin/deals', data),
  update: (id, data) => api.put(`/admin/deals/${id}`, data),
  completeSale: (id, data) => api.post(`/admin/deals/${id}/complete`, data),
  cancel: (id, data) => api.post(`/admin/deals/${id}/cancel`, data),
  delete: (id) => api.delete(`/admin/deals/${id}`)
};

// Settings API
export const settingsAPI = {
  getProfile: () => api.get('/admin/profile'),
  updateProfile: (data) => api.put('/admin/profile', data),
  updatePassword: (data) => api.put('/admin/password', data),
  update: (settings) => api.put('/admin/site-settings', settings)
};

// Helper to get image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '/placeholder-car.jpg';
  if (imagePath.startsWith('http')) return imagePath;
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  // Remove /api from the end to get the base server URL
  const serverUrl = baseUrl.replace('/api', '');
  return `${serverUrl}/uploads/cars/${imagePath}`;
};

export default api;
