import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token em todas as requisições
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

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authService = {
  register: async (email, password) => {
    const response = await api.post('/register', { email, password });
    return response.data;
  },

  login: async (email, password) => {
    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    const response = await api.post('/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }

    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getCurrentUser: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
};

// Profile endpoints
export const profileService = {
  createProfile: async (profileData) => {
    const response = await api.post('/profile', profileData);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },
};

// Test endpoints
export const testService = {
  startTest: async () => {
    const response = await api.post('/test/start');
    return response.data;
  },

  submitResponse: async (sessionId, responseData) => {
    const response = await api.post(`/test/${sessionId}/response`, responseData);
    return response.data;
  },

  completeTest: async (sessionId) => {
    const response = await api.post(`/test/${sessionId}/complete`);
    return response.data;
  },

  getTestResult: async (sessionId) => {
    const response = await api.get(`/test/${sessionId}/result`);
    return response.data;
  },

  getTestSessions: async () => {
    const response = await api.get('/test/sessions');
    return response.data;
  },

  getCardHint: async (cardNumber) => {
    const response = await api.get(`/card/${cardNumber}/hint`);
    return response.data;
  },
};

export default api;
