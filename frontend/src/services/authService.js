import { apiRequest } from './apiClient';

export const loginRequest = (email, password) =>
  apiRequest('/auth/login', { method: 'POST', body: { email, password }, auth: false });

export const fetchCurrentUser = () => apiRequest('/auth/me');