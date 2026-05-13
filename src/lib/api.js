import axios from 'axios';

let apiUrl = window.__ENV_API_URL__;
const placeholder = '__API' + '_URL__';
// Se non è stato sostituito (es. dev locale), usiamo l'env di Vite
if (!apiUrl || apiUrl === placeholder) {
  apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
}

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor per aggiungere il token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor per gestire errori
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;