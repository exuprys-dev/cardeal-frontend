import axios from 'axios';

// URL de base de ton API Laravel
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// Intercepteur magique : Si un token admin est stocké, on l'injecte automatiquement 
// dans l'en-tête de chaque requête (Ce qu'on a expliqué pour le middleware Sanctum !)
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;