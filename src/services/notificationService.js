import { apiRequest } from './apiClient';

export const apiNotificationService = {
  list() {
    return apiRequest('/notifications');
  },
  markRead(id) {
    return apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
  },
  markAllRead() {
    return apiRequest('/notifications/read-all', { method: 'PATCH' });
  },
};
