// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { mockDb } from './mockDb';

export const mockWatchlistService = {
  async getWatchlist() {
    await mockDb.delay(200, 400);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }
    const ids = mockDb.watchlist
      .filter((w) => w.user === current._id)
      .map((w) => w.auction);
    const items = mockDb.auctions
      .filter((a) => ids.includes(a._id))
      .map((a) => mockDb.hydrateAuction(a));
    return { items };
  },

  async getWatchlistIds() {
    await mockDb.delay(100, 200);
    const current = mockDb.getCurrentUser();
    if (!current) return { ids: [] };
    const ids = mockDb.watchlist
      .filter((w) => w.user === current._id)
      .map((w) => w.auction);
    return { ids };
  },

  async addToWatchlist(auctionId) {
    await mockDb.delay(140, 260);
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in to watch auctions.' });
    }
    const exists = mockDb.watchlist.some(
      (w) => w.user === current._id && w.auction === auctionId
    );
    if (!exists) {
      mockDb.watchlist.push({ user: current._id, auction: auctionId });
      const auction = mockDb.auctions.find((a) => a._id === auctionId);
      if (auction) auction.watchersCount = (auction.watchersCount || 0) + 1;
    }
    return { watched: true, auctionId };
  },

  async removeFromWatchlist(auctionId) {
    await mockDb.delay(140, 260);
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }
    const prevLen = mockDb.watchlist.length;
    mockDb.watchlist = mockDb.watchlist.filter(
      (w) => !(w.user === current._id && w.auction === auctionId)
    );
    if (mockDb.watchlist.length < prevLen) {
      const auction = mockDb.auctions.find((a) => a._id === auctionId);
      if (auction && auction.watchersCount > 0) auction.watchersCount -= 1;
    }
    return { watched: false, auctionId };
  },
};
