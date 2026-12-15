import { apiRequest } from './apiClient';

export const apiAuctionService = {
  getAuctions(params) {
    return apiRequest('/auctions', { params });
  },
  getFeatured() {
    return apiRequest('/auctions/featured');
  },
  getCategories() {
    return apiRequest('/categories');
  },
  getPlatformOverview() {
    return apiRequest('/stats/overview');
  },
  getById(id) {
    return apiRequest(`/auctions/${id}`);
  },
  getRelated(id) {
    return apiRequest(`/auctions/${id}/related`);
  },
  createAuction(formData) {
    return apiRequest('/auctions', { method: 'POST', body: formData });
  },
  updateAuction(id, formData) {
    return apiRequest(`/auctions/${id}`, { method: 'PUT', body: formData });
  },
  deleteAuction(id) {
    return apiRequest(`/auctions/${id}`, { method: 'DELETE' });
  },
  getSellerListings(params) {
    return apiRequest('/seller/auctions', { params });
  },
  getSellerDashboard() {
    return apiRequest('/seller/dashboard');
  },
};
