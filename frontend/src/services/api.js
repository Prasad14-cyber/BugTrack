import axios from 'axios';

// Uses the Vite dev proxy (/api -> http://localhost:5000) by default.
// You can override this with VITE_API_URL in frontend/.env for production builds.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Helper to extract a clean error message from an Axios error
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (error.request) {
    return 'Cannot connect to the backend server. Make sure the Express API is running on port 5000.';
  }
  return error.message || 'An unexpected error occurred.';
};

// Dashboard API
export const fetchDashboardStats = async () => {
  const response = await api.get('/dashboard/stats');
  return response.data.data;
};

// Bug CRUD APIs
export const fetchBugs = async ({ search = '', status = 'All', priority = 'All' } = {}) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;
  if (priority && priority !== 'All') params.priority = priority;

  const response = await api.get('/bugs', { params });
  return response.data.data;
};

export const fetchBugById = async (id) => {
  const response = await api.get(`/bugs/${id}`);
  return response.data.data;
};

export const createBug = async (bugData) => {
  const response = await api.post('/bugs', bugData);
  return response.data.data;
};

export const updateBug = async (id, bugData) => {
  const response = await api.put(`/bugs/${id}`, bugData);
  return response.data.data;
};

export const updateBugStatusOrPriority = async (id, payload) => {
  const response = await api.patch(`/bugs/${id}/status`, payload);
  return response.data.data;
};

export const deleteBug = async (id) => {
  const response = await api.delete(`/bugs/${id}`);
  return response.data;
};

export default api;
