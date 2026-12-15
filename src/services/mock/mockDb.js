// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { USERS } from '../../data/users';
import { CATEGORIES } from '../../data/categories';
import { AUCTIONS } from '../../data/auctions';
import { BIDS } from '../../data/bids';
import { INITIAL_WATCHLIST, NOTIFICATIONS } from '../../data/notifications';
import { PLATFORM_STATS } from '../../data/platformStats';
import { ApiError } from '../apiClient';
import { AUCTION_STATUS } from '../../utils/constants';
import { storage } from '../../utils/storage';

const clone = (v) => JSON.parse(JSON.stringify(v));

class MockDatabase {
  constructor() {
    this.users = clone(USERS);
    this.categories = clone(CATEGORIES);
    this.auctions = clone(AUCTIONS);
    this.bids = clone(BIDS);
    this.watchlist = clone(INITIAL_WATCHLIST);
    this.notifications = clone(NOTIFICATIONS);
    this.stats = clone(PLATFORM_STATS);
    this.simulateError = false;
  }

  setErrorSimulation(enabled) {
    this.simulateError = Boolean(enabled);
  }

  shouldFail() {
    return Boolean(this.simulateError || (typeof window !== 'undefined' && window.__BIDX_SIMULATE_ERROR__));
  }

  async delay(min = 240, max = 520) {
    const ms = Math.floor(min + Math.random() * (max - min));
    await new Promise((res) => setTimeout(res, ms));
    if (this.shouldFail()) {
      throw new ApiError({
        status: 503,
        code: 'SIMULATED_ERROR',
        message: 'Simulated network failure while fetching data. Please retry.',
      });
    }
  }

  getCurrentUser() {
    const stored = storage.getUser();
    if (!stored?._id) return null;
    return this.users.find((u) => u._id === stored._id) || stored;
  }

  syncAuctionLifecycle() {
    const now = Date.now();
    for (const auction of this.auctions) {
      const startMs = new Date(auction.startTime).getTime();
      const endMs = new Date(auction.endTime).getTime();

      if (auction.status === AUCTION_STATUS.UPCOMING && startMs <= now && endMs > now) {
        auction.status = AUCTION_STATUS.LIVE;
      }

      if (auction.status === AUCTION_STATUS.LIVE && endMs <= now) {
        auction.status = AUCTION_STATUS.ENDED;
        auction.winner = auction.highestBidder || null;
        auction.finalPrice = auction.highestBidder ? auction.currentBid : null;
        auction.paymentStatus = auction.highestBidder ? auction.paymentStatus || 'pending' : null;
      }
    }
  }

  maskName(fullName = 'Bidder') {
    const parts = String(fullName).trim().split(/\s+/);
    const first = parts[0] || 'User';
    const maskedFirst =
      first.length <= 2
        ? `${first[0]}*`
        : `${first[0]}${'*'.repeat(Math.min(3, first.length - 2))}${first[first.length - 1]}`;
    const lastInitial = parts[1] ? ` ${parts[1][0]}.` : '';
    return `${maskedFirst}${lastInitial}`;
  }

  hydrateAuction(raw) {
    this.syncAuctionLifecycle();
    const cat = this.categories.find((c) => c._id === raw.category);
    const sellerId = typeof raw.seller === 'object' ? raw.seller?._id : raw.seller;
    const seller = this.users.find((u) => u._id === sellerId);
    const winnerId = typeof raw.winner === 'object' ? raw.winner?._id : raw.winner;
    const winnerUser = winnerId ? this.users.find((u) => u._id === winnerId) : null;
    const auctionBids = this.bids.filter((b) => b.auction === raw._id);
    const uniqueBidders = new Set(auctionBids.map((b) => b.bidder)).size;

    return {
      ...raw,
      categoryName: cat?.name || 'General',
      categorySlug: cat?.slug || 'general',
      seller: seller
        ? {
            _id: seller._id,
            name: seller.name,
            rating: seller.rating || 4.8,
            isVerified: Boolean(seller.isVerified),
            itemsSold: seller.itemsSold || 0,
            city: seller.city || 'India',
            createdAt: seller.createdAt,
          }
        : {
            _id: sellerId || 'unknown',
            name: 'Verified Seller',
            rating: 4.7,
            isVerified: true,
            itemsSold: 10,
            city: 'India',
            createdAt: raw.createdAt,
          },
      winnerName: winnerUser ? this.maskName(winnerUser.name) : null,
      winnerFullName: winnerUser?.name || null,
      uniqueBiddersCount: uniqueBidders,
    };
  }

  hydrateBid(raw, includeAuction = false) {
    const bidder = this.users.find((u) => u._id === raw.bidder);
    const currentUser = this.getCurrentUser();
    const isMine = currentUser && raw.bidder === currentUser._id;
    const base = {
      ...raw,
      bidderMasked: isMine ? `${bidder?.name || 'You'} (You)` : this.maskName(bidder?.name),
      bidderName: bidder?.name || 'Bidder',
      isCurrentUser: Boolean(isMine),
    };
    if (includeAuction) {
      const auction = this.auctions.find((a) => a._id === raw.auction);
      base.auctionDetails = auction ? this.hydrateAuction(auction) : null;
    }
    return base;
  }

  nextId(prefix) {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `${prefix}_65f9${Date.now().toString(16)}${rand}`;
  }
}

export const mockDb = new MockDatabase();
if (typeof window !== 'undefined') {
  window.__BIDX_MOCK_DB__ = mockDb;
}
