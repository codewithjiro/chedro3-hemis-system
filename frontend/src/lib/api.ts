import axios from 'axios';

const api = axios.create({
  withCredentials: true,
  headers: { 'X-HEMIS': '1' },
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Only set Content-Type for non-FormData requests
api.interceptors.request.use((config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

export default api;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/'))
      window.location.replace('/login');
    return Promise.reject(error);
  },
);
