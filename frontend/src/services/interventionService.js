import { apiRequest } from './apiClient';

export const createIntervention = (data) =>
  apiRequest('/interventions', { method: 'POST', body: data });