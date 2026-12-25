import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Cars API
export const carsAPI = {
  getAll: (params) => api.get('/cars', { params }),
  getById: (id) => api.get(`/cars/${id}`),
  getFeatured: (limit = 6) => api.get('/cars/featured', { params: { limit } }),
  getRelated: (id, limit = 4) => api.get(`/cars/${id}/related`, { params: { limit } })
};

// Inquiries API
export const inquiriesAPI = {
  create: (data) => api.post('/inquiries', data)
};

// Settings API
export const settingsAPI = {
  get: () => api.get('/site-settings')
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
