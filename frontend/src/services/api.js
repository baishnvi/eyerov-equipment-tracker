import axios from 'axios';
import { getActiveSocketId } from './socketBridge.js';

export const TOKEN_STORAGE_KEY = 'eyerov.token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const socketId = getActiveSocketId();

  if (socketId) {
    config.headers['X-Socket-Id'] = socketId;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isCredentialRequest = url.startsWith('/auth/login') || url.startsWith('/auth/register');

    if (status === 401 && !isCredentialRequest) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    return Promise.reject(error);
  },
);

export default api;
