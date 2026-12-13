import { apiRequest } from './apiClient';

export const createIntervention = (data) =>
  apiRequest('/interventions', { method: 'POST', body: data });

export const searchNearbyInterventions = (rayon) =>
  apiRequest(`/interventions/proches?rayon=${encodeURIComponent(rayon)}`);