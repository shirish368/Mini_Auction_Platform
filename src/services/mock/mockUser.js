// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { AUCTION_STATUS } from '../../utils/constants';
import { mockDb } from './mockDb';

export const mockUserService = {
  async updateProfile(payload) {
    await mockDb.delay(250, 450);
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }
    const idx = mockDb.users.findIndex((u) => u._id === current._id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'User not found.' });
    }

    const emailLower = String(payload.email || current.email).trim().toLowerCase();
    const duplicate = mockDb.users.some(
      (u) => u._id !== current._id && u.email.toLowerCase() === emailLower
    );
    if (duplicate) {
      throw new ApiError({
        status: 409,
        code: 'EMAIL_EXISTS',
        message: 'This email is already used by another account.',
        fieldErrors: { email: 'Email already in use.' },
      });
    }

    mockDb.users[idx] = {
      ...mockDb.users[idx],
      name: String(payload.name ?? mockDb.users[idx].name).trim(),
      email: emailLower,
      phone: String(payload.phone ?? mockDb.users[idx].phone ?? '').trim(),
      city: String(payload.city ?? mockDb.users[idx].city ?? '').trim(),
      address: String(payload.address ?? mockDb.users[idx].address ?? '').trim(),
    };

    return { user: { ...mockDb.users[idx] } };
  },

  async changePassword({ currentPassword, newPassword }) {
    await mockDb.delay(250, 450);
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      throw new ApiError({
        status: 400,
        code: 'INVALID_PASSWORD',
        message: 'New password must be at least 8 characters.',
      });
    }
    return { success: true, message: 'Password updated (demo simulation).' };
  },

  async getWonAuctions() {
    await mockDb.delay(220, 420);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }
    const won = mockDb.auctions
      .filter((a) => a.status === AUCTION_STATUS.ENDED && a.winner === current._id)
      .map((a) => mockDb.hydrateAuction(a))
      .sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime());

    return { items: won };
  },

  async getBuyerDashboard() {
    await mockDb.delay(260, 480);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    const myBids = mockDb.bids.filter((b) => b.bidder === current._id);
    const bidAuctionIds = [...new Set(myBids.map((b) => b.auction))];

    const activeBidItems = bidAuctionIds
      .map((auctionId) => {
        const raw = mockDb.auctions.find((a) => a._id === auctionId);
        if (!raw || raw.status !== AUCTION_STATUS.LIVE) return null;
        const userMaxBid = Math.max(
          ...myBids.filter((b) => b.auction === auctionId).map((b) => b.amount)
        );
        return {
          auction: mockDb.hydrateAuction(raw),
          yourBid: userMaxBid,
          isWinning: raw.highestBidder === current._id,
        };
      })
      .filter(Boolean);

    const wonAuctions = mockDb.auctions.filter(
      (a) => a.status === AUCTION_STATUS.ENDED && a.winner === current._id
    );

    const watchedIds = mockDb.watchlist
      .filter((w) => w.user === current._id)
      .map((w) => w.auction);

    const watchedAuctions = mockDb.auctions
      .filter((a) => watchedIds.includes(a._id))
      .map((a) => mockDb.hydrateAuction(a));

    const outbidCount = activeBidItems.filter((item) => !item.isWinning).length;
    const totalCommitted = activeBidItems
      .filter((item) => item.isWinning)
      .reduce((sum, item) => sum + item.yourBid, 0);

    const upcomingEndings = [...activeBidItems.map((i) => i.auction), ...watchedAuctions]
      .filter((a, idx, arr) => a.status === AUCTION_STATUS.LIVE && arr.findIndex((x) => x._id === a._id) === idx)
      .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime())
      .slice(0, 4);

    const activity = mockDb.notifications
      .filter((n) => n.user === current._id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);

    return {
      stats: {
        activeBids: activeBidItems.length,
        auctionsWon: wonAuctions.length,
        watchedCount: watchedAuctions.length,
        outbidCount,
        totalCommitted,
      },
      activeBidItems,
      upcomingEndings,
      watchedPreview: watchedAuctions.slice(0, 3),
      activity,
    };
  },
};
