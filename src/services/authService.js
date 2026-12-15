import { apiRequest } from './apiClient';

export const apiAuthService = {
  register(payload) {
    return apiRequest('/auth/register', { method: 'POST', body: payload });
  },
  login(credentials) {
    return apiRequest('/auth/login', { method: 'POST', body: credentials });
  },
  me() {
    return apiRequest('/auth/me');
  },
  logout() {
    return Promise.resolve({ success: true });
  },
};
