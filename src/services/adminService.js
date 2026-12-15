import { apiRequest } from './apiClient';

export const apiAdminService = {
  getStats() {
    return apiRequest('/admin/stats');
  },
  getUsers(params) {
    return apiRequest('/admin/users', { params });
  },
  updateUser(id, payload) {
    return apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: payload });
  },
  deleteUser(id) {
    return apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
  },
  getAuctions(params) {
    return apiRequest('/admin/auctions', { params });
  },
  updateAuctionStatus(id, payload) {
    return apiRequest(`/admin/auctions/${id}`, { method: 'PATCH', body: payload });
  },
  removeAuction(id, payload) {
    return apiRequest(`/admin/auctions/${id}`, { method: 'DELETE', body: payload });
  },
  getPendingListings() {
    return apiRequest('/admin/listings/pending');
  },
  approveListing(id) {
    return apiRequest(`/admin/listings/${id}/approve`, { method: 'POST' });
  },
  rejectListing(id, payload) {
    return apiRequest(`/admin/listings/${id}/reject`, { method: 'POST', body: payload });
  },
  getReports(params) {
    return apiRequest('/admin/reports', { params });
  },
};
