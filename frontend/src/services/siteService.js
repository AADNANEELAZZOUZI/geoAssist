import { apiRequest } from './apiClient';

export const fetchSites = () => apiRequest('/sites');