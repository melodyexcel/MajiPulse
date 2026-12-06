
import axios from 'axios';

export const API_ROOT = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/'
).replace(/api\/?$/, '');

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  const isPublicRequest =
    config.url?.includes('vendors/register/');

  if (token && !isPublicRequest) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

export default api;
