import { apiRequest } from './apiClient';

export const fetchSites = () => apiRequest('/sites');
export const createSite = (site) => apiRequest('/sites', { method: 'POST', body: site });