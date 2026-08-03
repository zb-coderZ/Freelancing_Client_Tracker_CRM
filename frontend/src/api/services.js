import apiClient from './client';

// Auth
export const registerUser = (data) => apiClient.post('/auth/register', data);
export const loginUser = (data) => apiClient.post('/auth/login', data);

// Profile
export const getProfile = () => apiClient.get('/profile');
export const updateProfile = (data) => apiClient.put('/profile', data);
export const getApiKey = () => apiClient.get('/profile/api-key');
export const regenerateApiKey = () => apiClient.post('/profile/api-key/regenerate');

// Dashboard
export const getDashboard = () => apiClient.get('/dashboard');

// Clients
export const getClients = (params) => apiClient.get('/clients', { params });
export const getClient = (id) => apiClient.get(`/clients/${id}`);
export const createClient = (data) => apiClient.post('/clients', data);
export const updateClient = (id, data) => apiClient.put(`/clients/${id}`, data);
export const deleteClient = (id) => apiClient.delete(`/clients/${id}`);

// Notes
export const getNotes = (clientId) => apiClient.get(`/clients/${clientId}/notes`);
export const addNote = (clientId, data) => apiClient.post(`/clients/${clientId}/notes`, data);

// Follow-ups
export const getFollowups = (filter) => apiClient.get('/followups', { params: { filter } });
export const createFollowup = (data) => apiClient.post('/followups', data);
export const updateFollowup = (id, data) => apiClient.put(`/followups/${id}`, data);

// Activities
export const getActivities = (limit) => apiClient.get('/activities', { params: { limit } });
