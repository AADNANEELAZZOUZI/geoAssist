import { apiRequest } from './apiClient';

export const savePosition = (localisation) =>
  apiRequest('/techniciens/me/position', { method: 'PATCH', body: { localisation } });

export const saveDisponibilite = (disponible) =>
  apiRequest('/techniciens/me/disponibilite', { method: 'PATCH', body: { disponible } });