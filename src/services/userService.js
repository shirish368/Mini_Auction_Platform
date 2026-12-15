import { apiRequest } from './apiClient';

export const apiUserService = {
  updateProfile(payload) {
    return apiRequest('/users/me', { method: 'PUT', body: payload });
  },
  changePassword(payload) {
    return apiRequest('/users/me/password', { method: 'PUT', body: payload });
  },
  getWonAuctions() {
    return apiRequest('/users/me/won');
  },
  getBuyerDashboard() {
    return apiRequest('/users/me/dashboard');
  },
};
