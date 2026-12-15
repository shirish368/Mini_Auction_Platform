// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { AUCTION_STATUS, ROLES } from '../../utils/constants';
import { mockDb } from './mockDb';

export const mockAdminService = {
  async getStats() {
    await mockDb.delay(260, 480);
    mockDb.syncAuctionLifecycle();

    const activeAuctions = mockDb.auctions.filter((a) => a.status === AUCTION_STATUS.LIVE).length;
    const completedAuctions = mockDb.auctions.filter((a) => a.status === AUCTION_STATUS.ENDED).length;
    const pendingListings = mockDb.auctions.filter(
      (a) => a.status === AUCTION_STATUS.PENDING_APPROVAL
    ).length;

    const totalBidValue = mockDb.auctions.reduce(
      (sum, a) => sum + (a.bidCount > 0 ? Number(a.currentBid || 0) : 0),
      0
    );

    const categoryBreakdown = mockDb.categories.map((cat) => {
      const catAuctions = mockDb.auctions.filter((a) => a.category === cat._id);
      const gmv = catAuctions.reduce(
        (sum, a) => sum + (a.bidCount > 0 ? Number(a.currentBid || 0) : 0),
        0
      );
      return {
        _id: cat._id,
        category: cat.name,
        count: catAuctions.length,
        gmv,
      };
    });

    const pendingQueue = mockDb.auctions
      .filter((a) => a.status === AUCTION_STATUS.PENDING_APPROVAL)
      .map((a) => mockDb.hydrateAuction(a));

    return {
      stats: {
        totalUsers: mockDb.users.length,
        activeAuctions,
        completedAuctions,
        pendingListings,
        totalBidValue,
      },
      series: mockDb.stats.series,
      categoryBreakdown,
      activity: mockDb.stats.activity.slice(0, 8),
      needsAttention: pendingQueue,
    };
  },

  async getUsers(params = {}) {
    await mockDb.delay(240, 460);
    const {
      q = '',
      role = 'all',
      status = 'all',
      sort = 'newest',
      page = 1,
      limit = 10,
    } = params;

    const query = String(q).trim().toLowerCase();
    let list = [...mockDb.users];

    if (query) {
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          (u.city || '').toLowerCase().includes(query)
      );
    }
    if (role && role !== 'all') {
      list = list.filter((u) => u.role === role);
    }
    if (status && status !== 'all') {
      list = list.filter((u) => u.status === status);
    }

    if (sort === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name_desc') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === 'last_active') {
      list.sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime());
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIdx = (safePage - 1) * limit;

    return {
      items: list.slice(startIdx, startIdx + limit),
      page: safePage,
      limit,
      total,
      totalPages,
    };
  },

  async updateUser(id, payload) {
    await mockDb.delay(220, 420);
    const current = mockDb.getCurrentUser();
    if (current && current._id === id) {
      throw new ApiError({
        status: 403,
        code: 'SELF_MODIFICATION_FORBIDDEN',
        message: 'Administrators cannot suspend or change their own role.',
      });
    }
    const idx = mockDb.users.findIndex((u) => u._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'User not found.' });
    }
    mockDb.users[idx] = {
      ...mockDb.users[idx],
      ...(payload.status ? { status: payload.status } : {}),
      ...(payload.role && Object.values(ROLES).includes(payload.role) ? { role: payload.role } : {}),
    };
    return { user: { ...mockDb.users[idx] } };
  },

  async deleteUser(id) {
    await mockDb.delay(240, 420);
    const current = mockDb.getCurrentUser();
    if (current && current._id === id) {
      throw new ApiError({
        status: 403,
        code: 'SELF_DELETE_FORBIDDEN',
        message: 'You cannot delete your own administrator account.',
      });
    }
    const idx = mockDb.users.findIndex((u) => u._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'User not found.' });
    }
    mockDb.users.splice(idx, 1);
    return { success: true };
  },

  async getAuctions(params = {}) {
    await mockDb.delay(240, 460);
    mockDb.syncAuctionLifecycle();
    const { q = '', status = 'all', category = 'all', page = 1, limit = 10 } = params;
    const query = String(q).trim().toLowerCase();

    let list = mockDb.auctions.map((a) => mockDb.hydrateAuction(a));
    if (query) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.seller.name.toLowerCase().includes(query) ||
          a.categoryName.toLowerCase().includes(query)
      );
    }
    if (status && status !== 'all') {
      list = list.filter((a) => a.status === status);
    }
    if (category && category !== 'all') {
      list = list.filter((a) => a.category === category);
    }

    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIdx = (safePage - 1) * limit;

    return {
      items: list.slice(startIdx, startIdx + limit),
      page: safePage,
      limit,
      total,
      totalPages,
    };
  },

  async updateAuctionStatus(id, { status, reason } = {}) {
    await mockDb.delay(240, 420);
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Auction not found.' });
    }
    const auction = mockDb.auctions[idx];
    if (status === AUCTION_STATUS.ENDED) {
      auction.status = AUCTION_STATUS.ENDED;
      auction.endTime = new Date().toISOString();
      auction.winner = auction.highestBidder || null;
      auction.finalPrice = auction.highestBidder ? auction.currentBid : null;
      auction.rejectionReason = reason || null;
    } else if (status) {
      auction.status = status;
    }
    auction.updatedAt = new Date().toISOString();
    return { auction: mockDb.hydrateAuction(auction) };
  },

  async removeAuction(id, { reason } = {}) {
    await mockDb.delay(240, 420);
    if (!String(reason || '').trim()) {
      throw new ApiError({
        status: 400,
        code: 'REASON_REQUIRED',
        message: 'A removal reason is required.',
      });
    }
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Auction not found.' });
    }
    const [removed] = mockDb.auctions.splice(idx, 1);
    mockDb.stats.activity.unshift({
      _id: mockDb.nextId('act'),
      type: 'admin',
      message: `Admin removed "${removed.title}" (${reason.trim()})`,
      createdAt: new Date().toISOString(),
    });
    return { success: true };
  },

  async getPendingListings() {
    await mockDb.delay(220, 400);
    mockDb.syncAuctionLifecycle();
    const items = mockDb.auctions
      .filter((a) => a.status === AUCTION_STATUS.PENDING_APPROVAL)
      .map((a) => mockDb.hydrateAuction(a))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { items };
  },

  async approveListing(id) {
    await mockDb.delay(250, 460);
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Listing not found.' });
    }
    const auction = mockDb.auctions[idx];
    const startMs = new Date(auction.startTime).getTime();
    const now = Date.now();
    // If start time is already in the past or within 5 minutes, publish directly as live
    auction.status = startMs <= now + 5 * 60 * 1000 ? AUCTION_STATUS.LIVE : AUCTION_STATUS.UPCOMING;
    auction.rejectionReason = null;
    auction.updatedAt = new Date().toISOString();

    mockDb.notifications.unshift({
      _id: mockDb.nextId('n'),
      user: auction.seller,
      type: 'listing_approved',
      title: 'Listing approved',
      message: `Your listing "${auction.title}" is now ${auction.status}.`,
      auction: auction._id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    mockDb.stats.activity.unshift({
      _id: mockDb.nextId('act'),
      type: 'listing',
      message: `Approved listing "${auction.title}" (${auction.status})`,
      createdAt: new Date().toISOString(),
    });

    return { auction: mockDb.hydrateAuction(auction) };
  },

  async rejectListing(id, { reason } = {}) {
    await mockDb.delay(250, 460);
    if (!String(reason || '').trim()) {
      throw new ApiError({
        status: 400,
        code: 'REASON_REQUIRED',
        message: 'Please provide a rejection reason.',
      });
    }
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Listing not found.' });
    }
    const auction = mockDb.auctions[idx];
    auction.status = AUCTION_STATUS.REJECTED;
    auction.rejectionReason = reason.trim();
    auction.updatedAt = new Date().toISOString();

    mockDb.notifications.unshift({
      _id: mockDb.nextId('n'),
      user: auction.seller,
      type: 'listing_rejected',
      title: 'Listing rejected',
      message: `"${auction.title}" was rejected: ${reason.trim()}`,
      auction: auction._id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return { auction: mockDb.hydrateAuction(auction) };
  },

  async getReports({ range = '30d' } = {}) {
    await mockDb.delay(260, 480);
    mockDb.syncAuctionLifecycle();
    const multiplier = range === '7d' ? 1 : range === '90d' ? 4.2 : 2.1;

    const totalGmv = mockDb.auctions.reduce(
      (sum, a) => sum + (a.bidCount > 0 ? Number(a.currentBid || 0) : 0),
      0
    );

    const topAuctions = mockDb.auctions
      .filter((a) => a.bidCount > 0)
      .map((a) => mockDb.hydrateAuction(a))
      .sort((a, b) => b.currentBid - a.currentBid)
      .slice(0, 6);

    const sellerStatsMap = new Map();
    for (const raw of mockDb.auctions) {
      const a = mockDb.hydrateAuction(raw);
      const existing = sellerStatsMap.get(a.seller._id) || {
        _id: a.seller._id,
        name: a.seller.name,
        city: a.seller.city,
        rating: a.seller.rating,
        listings: 0,
        bidsReceived: 0,
        gmv: 0,
      };
      existing.listings += 1;
      existing.bidsReceived += Number(a.bidCount || 0);
      existing.gmv += a.bidCount > 0 ? Number(a.currentBid || 0) : 0;
      sellerStatsMap.set(a.seller._id, existing);
    }

    const topSellers = [...sellerStatsMap.values()]
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 6);

    const categoryPerformance = mockDb.categories.map((cat) => {
      const items = mockDb.auctions.filter((a) => a.category === cat._id);
      const gmv = items.reduce((s, a) => s + (a.bidCount > 0 ? Number(a.currentBid || 0) : 0), 0);
      const bids = items.reduce((s, a) => s + Number(a.bidCount || 0), 0);
      return {
        _id: cat._id,
        name: cat.name,
        count: items.length,
        listings: items.length,
        bids,
        gmv,
      };
    });

    return {
      range,
      kpis: {
        gmv: Math.round(totalGmv * multiplier),
        totalBids: Math.round(mockDb.bids.length * multiplier * 1.4),
        newUsers: Math.round(mockDb.users.length * multiplier * 1.6),
        avgBidValue: Math.round(totalGmv / Math.max(1, mockDb.bids.length)),
      },
      series: {
        bidVolumePerDay: mockDb.stats.series.bidVolumePerDay.map((d) => ({
          ...d,
          count: Math.round(d.count * multiplier),
          gmv: Math.round(d.gmv * multiplier),
        })),
        signupsPerDay: mockDb.stats.series.signupsPerDay.map((d) => ({
          ...d,
          count: Math.round(d.count * multiplier),
        })),
      },
      categoryPerformance,
      topAuctions,
      topSellers,
    };
  },
};
