import { apiRequest } from './apiClient';

export const fetchActiveSecteurs = () => apiRequest('/secteurs?actif=true');