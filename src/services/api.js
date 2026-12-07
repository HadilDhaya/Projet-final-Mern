import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  // URL dynamique : VITE_API_URL en production (Vercel), localhost en développement
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Intercepteur de requête : ajoute le jeton Bearer avant chaque appel
// (api.js est du JS pur hors composant : on lit Redux avec store.getState())
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config; // Obligatoire : renvoie la config à Axios
});

// Défi 2 : déconnexion automatique sur HTTP 401 (jeton expiré ou invalide)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/')) {
      store.dispatch(logout());
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
