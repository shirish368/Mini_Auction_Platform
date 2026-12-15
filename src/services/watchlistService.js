import { apiRequest } from './apiClient';

export const apiWatchlistService = {
  getWatchlist() {
    return apiRequest('/users/me/watchlist');
  },
  getWatchlistIds() {
    return apiRequest('/users/me/watchlist/ids');
  },
  addToWatchlist(auctionId) {
    return apiRequest(`/users/me/watchlist/${auctionId}`, { method: 'POST' });
  },
  removeFromWatchlist(auctionId) {
    return apiRequest(`/users/me/watchlist/${auctionId}`, { method: 'DELETE' });
  },
};
