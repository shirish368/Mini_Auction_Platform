// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { AUCTION_STATUS } from '../../utils/constants';
import { filterAuctions } from '../../utils/filters';
import { sortAuctions } from '../../utils/sorters';
import { mockDb } from './mockDb';

export const mockAuctionService = {
  async getAuctions(params = {}) {
    await mockDb.delay(260, 520);
    mockDb.syncAuctionLifecycle();

    const {
      page = 1,
      limit = 9,
      q = '',
      category = [],
      status = 'all',
      minPrice = '',
      maxPrice = '',
      condition = 'all',
      sort = 'ending_soon',
    } = params;

    const categoriesArr = Array.isArray(category)
      ? category
      : String(category || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const hydrated = mockDb.auctions.map((a) => mockDb.hydrateAuction(a));
    const filtered = filterAuctions(hydrated, {
      q,
      categories: categoriesArr,
      status,
      minPrice,
      maxPrice,
      condition,
    });
    const sorted = sortAuctions(filtered, sort);

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 9);
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));
    const safePage = Math.min(pageNum, totalPages);
    const startIdx = (safePage - 1) * limitNum;

    return {
      items: sorted.slice(startIdx, startIdx + limitNum),
      page: safePage,
      limit: limitNum,
      total,
      totalPages,
    };
  },

  async getFeatured() {
    await mockDb.delay(200, 400);
    mockDb.syncAuctionLifecycle();
    const live = mockDb.auctions
      .filter((a) => a.status === AUCTION_STATUS.LIVE)
      .sort((a, b) => Number(b.watchersCount || 0) - Number(a.watchersCount || 0))
      .slice(0, 4)
      .map((a) => mockDb.hydrateAuction(a));
    return { items: live };
  },

  async getCategories() {
    await mockDb.delay(140, 260);
    mockDb.syncAuctionLifecycle();
    const publicStatuses = new Set([AUCTION_STATUS.LIVE, AUCTION_STATUS.UPCOMING]);
    const categories = mockDb.categories.map((cat) => ({
      ...cat,
      auctionCount: mockDb.auctions.filter(
        (a) => a.category === cat._id && publicStatuses.has(a.status)
      ).length,
    }));
    return { items: categories };
  },

  async getPlatformOverview() {
    await mockDb.delay(150, 260);
    return { ...mockDb.stats.landing };
  },

  async getById(id) {
    await mockDb.delay(220, 420);
    mockDb.syncAuctionLifecycle();
    const found = mockDb.auctions.find((a) => a._id === id);
    if (!found) {
      throw new ApiError({
        status: 404,
        code: 'AUCTION_NOT_FOUND',
        message: 'This auction listing could not be found.',
      });
    }
    return { auction: mockDb.hydrateAuction(found) };
  },

  async getRelated(id) {
    await mockDb.delay(180, 320);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.auctions.find((a) => a._id === id);
    if (!current) return { items: [] };

    const sameCategory = mockDb.auctions
      .filter(
        (a) =>
          a._id !== id &&
          a.category === current.category &&
          (a.status === AUCTION_STATUS.LIVE || a.status === AUCTION_STATUS.UPCOMING)
      )
      .slice(0, 4);

    if (sameCategory.length < 4) {
      const extras = mockDb.auctions
        .filter(
          (a) =>
            a._id !== id &&
            !sameCategory.some((s) => s._id === a._id) &&
            a.status === AUCTION_STATUS.LIVE
        )
        .slice(0, 4 - sameCategory.length);
      sameCategory.push(...extras);
    }

    return { items: sameCategory.map((a) => mockDb.hydrateAuction(a)) };
  },

  async createAuction(payload) {
    await mockDb.delay(350, 620);
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    // Extract fields whether payload is FormData or plain object
    const data = payload instanceof FormData ? Object.fromEntries(payload.entries()) : { ...payload };
    let specs = [];
    if (typeof data.specs === 'string') {
      try {
        specs = JSON.parse(data.specs);
      } catch {
        specs = [];
      }
    } else if (Array.isArray(data.specs)) {
      specs = data.specs;
    }

    let images = [];
    if (payload instanceof FormData) {
      const uploadedFiles = payload.getAll('images');
      const existingUrls = payload.getAll('imageUrls');
      images = [
        ...existingUrls.filter(Boolean),
        ...uploadedFiles.map((f) => (typeof f === 'string' ? f : URL.createObjectURL(f))),
      ];
    } else if (Array.isArray(data.images)) {
      images = data.images.map((img) =>
        typeof img === 'string' ? img : img.previewUrl || (img.file ? URL.createObjectURL(img.file) : '')
      ).filter(Boolean);
    }

    const now = new Date().toISOString();
    const startingPrice = Number(data.startingPrice);
    const minIncrement = Number(data.minIncrement);

    const newAuction = {
      _id: mockDb.nextId('a'),
      title: String(data.title || '').trim(),
      description: String(data.description || '').trim(),
      specs,
      category: data.category,
      condition: data.condition || 'good',
      images,
      seller: current._id,
      startingPrice,
      minIncrement,
      currentBid: startingPrice,
      highestBidder: null,
      bidCount: 0,
      watchersCount: 0,
      startTime: new Date(data.startTime).toISOString(),
      endTime: new Date(data.endTime).toISOString(),
      status: AUCTION_STATUS.PENDING_APPROVAL,
      winner: null,
      finalPrice: null,
      rejectionReason: null,
      createdAt: now,
      updatedAt: now,
    };

    mockDb.auctions.unshift(newAuction);
    mockDb.stats.activity.unshift({
      _id: mockDb.nextId('act'),
      type: 'listing',
      message: `${current.name} submitted ${newAuction.title} for approval`,
      createdAt: now,
    });

    return { auction: mockDb.hydrateAuction(newAuction) };
  },

  async updateAuction(id, payload) {
    await mockDb.delay(320, 560);
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Listing not found.' });
    }
    const existing = mockDb.auctions[idx];
    const data = payload instanceof FormData ? Object.fromEntries(payload.entries()) : { ...payload };

    let specs = existing.specs;
    if (typeof data.specs === 'string') {
      try {
        specs = JSON.parse(data.specs);
      } catch {
        specs = existing.specs;
      }
    } else if (Array.isArray(data.specs)) {
      specs = data.specs;
    }

    let images = existing.images;
    if (Array.isArray(data.images) && data.images.length > 0) {
      images = data.images.map((img) =>
        typeof img === 'string' ? img : img.previewUrl || (img.file ? URL.createObjectURL(img.file) : '')
      ).filter(Boolean);
    }

    const hasBids = existing.bidCount > 0;
    const updated = {
      ...existing,
      title: String(data.title ?? existing.title).trim(),
      description: String(data.description ?? existing.description).trim(),
      specs,
      category: hasBids ? existing.category : data.category ?? existing.category,
      condition: data.condition ?? existing.condition,
      images,
      startingPrice: hasBids ? existing.startingPrice : Number(data.startingPrice ?? existing.startingPrice),
      currentBid: hasBids ? existing.currentBid : Number(data.startingPrice ?? existing.startingPrice),
      minIncrement: hasBids ? existing.minIncrement : Number(data.minIncrement ?? existing.minIncrement),
      startTime: hasBids ? existing.startTime : new Date(data.startTime ?? existing.startTime).toISOString(),
      endTime: hasBids ? existing.endTime : new Date(data.endTime ?? existing.endTime).toISOString(),
      status: existing.status === AUCTION_STATUS.REJECTED ? AUCTION_STATUS.PENDING_APPROVAL : existing.status,
      rejectionReason: existing.status === AUCTION_STATUS.REJECTED ? null : existing.rejectionReason,
      updatedAt: new Date().toISOString(),
    };

    mockDb.auctions[idx] = updated;
    return { auction: mockDb.hydrateAuction(updated) };
  },

  async deleteAuction(id) {
    await mockDb.delay(250, 450);
    const idx = mockDb.auctions.findIndex((a) => a._id === id);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Listing not found.' });
    }
    mockDb.auctions.splice(idx, 1);
    return { success: true };
  },

  async getSellerListings(params = {}) {
    await mockDb.delay(240, 450);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    const { q = '', status = 'all', sort = 'newest', page = 1, limit = 8 } = params;
    const query = String(q).trim().toLowerCase();

    let list = mockDb.auctions
      .filter((a) => a.seller === current._id)
      .map((a) => mockDb.hydrateAuction(a));

    if (query) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.categoryName.toLowerCase().includes(query)
      );
    }
    if (status && status !== 'all') {
      list = list.filter((a) => a.status === status);
    }

    if (sort === 'highest_bid') {
      list.sort((a, b) => b.currentBid - a.currentBid);
    } else if (sort === 'most_bids') {
      list.sort((a, b) => b.bidCount - a.bidCount);
    } else if (sort === 'ending_soon') {
      list.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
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

  async getSellerDashboard() {
    await mockDb.delay(260, 480);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    const myListings = mockDb.auctions
      .filter((a) => a.seller === current._id)
      .map((a) => mockDb.hydrateAuction(a));

    const myListingIds = new Set(myListings.map((a) => a._id));
    const activeListings = myListings.filter((a) => a.status === AUCTION_STATUS.LIVE);
    const completedListings = myListings.filter((a) => a.status === AUCTION_STATUS.ENDED);
    const totalBidsReceived = myListings.reduce((sum, a) => sum + Number(a.bidCount || 0), 0);
    const totalRevenue = completedListings.reduce((sum, a) => sum + Number(a.finalPrice || 0), 0);

    const endingSoon = activeListings
      .slice()
      .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime())
      .slice(0, 4);

    const recentBids = mockDb.bids
      .filter((b) => myListingIds.has(b.auction))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6)
      .map((b) => mockDb.hydrateBid(b, true));

    return {
      stats: {
        totalListed: myListings.length,
        activeAuctions: activeListings.length,
        completedAuctions: completedListings.length,
        totalBidsReceived,
        totalRevenue,
      },
      endingSoon,
      recentBids,
      bidsOverTime: mockDb.stats.series.auctionsPerDay.map((d, idx) => ({
        date: d.date,
        count: Math.max(2, Math.round((totalBidsReceived / 7) * (0.6 + idx * 0.14))),
      })),
    };
  },
};
