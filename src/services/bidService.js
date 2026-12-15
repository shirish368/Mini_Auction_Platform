import { apiRequest } from './apiClient';

export const apiBidService = {
  placeBid(auctionId, amount) {
    return apiRequest(`/auctions/${auctionId}/bids`, { method: 'POST', body: { amount } });
  },
  getBidHistory(auctionId, params) {
    return apiRequest(`/auctions/${auctionId}/bids`, { params });
  },
  getMyBids(params) {
    return apiRequest('/users/me/bids', { params });
  },
  getSellerBids(params) {
    return apiRequest('/seller/bids', { params });
  },
};
