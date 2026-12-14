import { apiRequest } from './apiClient';

export const createIntervention = (data) =>
  apiRequest('/interventions', { method: 'POST', body: data });

export const searchNearbyInterventions = (rayon) =>
  apiRequest(`/interventions/proches?rayon=${encodeURIComponent(rayon)}`);

export const takeIntervention = (id, rayon) =>
  apiRequest(`/interventions/${id}/prise-en-charge`, { method: 'PATCH', body: { rayon } });


export const fetchMissions = () => apiRequest('/interventions');

export const changeInterventionStatus = (id, statut) =>
  apiRequest(`/interventions/${id}/statut`, { method: 'PATCH', body: { statut } });