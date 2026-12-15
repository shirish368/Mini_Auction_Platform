// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
import { ApiError } from '../apiClient';
import { AUCTION_STATUS, ROLES } from '../../utils/constants';
import { getMinNextBid } from '../../utils/bidRules';
import { formatINR } from '../../utils/formatCurrency';
import { mockDb } from './mockDb';

export const mockBidService = {
  async placeBid(auctionId, rawAmount) {
    await mockDb.delay(340, 620);
    mockDb.syncAuctionLifecycle();

    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in to place a bid.' });
    }
    if (current.role !== ROLES.BUYER) {
      throw new ApiError({
        status: 403,
        code: 'FORBIDDEN_ROLE',
        message: 'Only buyer accounts can place bids.',
      });
    }

    const idx = mockDb.auctions.findIndex((a) => a._id === auctionId);
    if (idx === -1) {
      throw new ApiError({ status: 404, code: 'NOT_FOUND', message: 'Auction not found.' });
    }

    const auction = mockDb.auctions[idx];
    if (auction.seller === current._id) {
      throw new ApiError({
        status: 409,
        code: 'SELF_BID',
        message: 'You cannot bid on your own listing.',
      });
    }

    if (auction.status !== AUCTION_STATUS.LIVE) {
      throw new ApiError({
        status: 409,
        code: 'AUCTION_ENDED',
        message: 'This auction is no longer accepting bids.',
      });
    }

    const amount = Number(rawAmount);
    const minNext = getMinNextBid(auction);
    if (!Number.isFinite(amount) || amount < minNext) {
      throw new ApiError({
        status: 409,
        code: 'BID_TOO_LOW',
        message: `Someone just outbid that amount. The minimum bid is now ${formatINR(minNext)}.`,
        meta: { minNextBid: minNext, currentBid: auction.currentBid },
      });
    }

    const previousLeader = auction.highestBidder;
    // Mark previous winning bid as outbid
    for (const b of mockDb.bids) {
      if (b.auction === auctionId && b.isWinning) {
        b.isWinning = false;
      }
    }

    const now = new Date().toISOString();
    const newBid = {
      _id: mockDb.nextId('b'),
      auction: auctionId,
      bidder: current._id,
      amount,
      createdAt: now,
      isWinning: true,
    };

    mockDb.bids.unshift(newBid);
    auction.currentBid = amount;
    auction.highestBidder = current._id;
    auction.bidCount = (auction.bidCount || 0) + 1;
    auction.updatedAt = now;

    if (previousLeader && previousLeader !== current._id) {
      mockDb.notifications.unshift({
        _id: mockDb.nextId('n'),
        user: previousLeader,
        type: 'outbid',
        title: 'You were outbid',
        message: `A higher bid of ${formatINR(amount)} was placed on ${auction.title}.`,
        auction: auctionId,
        isRead: false,
        createdAt: now,
      });
    }

    mockDb.notifications.unshift({
      _id: mockDb.nextId('n'),
      user: auction.seller,
      type: 'new_bid',
      title: 'New bid received',
      message: `${mockDb.maskName(current.name)} placed ${formatINR(amount)} on ${auction.title}.`,
      auction: auctionId,
      isRead: false,
      createdAt: now,
    });

    return {
      bid: mockDb.hydrateBid(newBid),
      auction: mockDb.hydrateAuction(auction),
    };
  },

  async getBidHistory(auctionId, { page = 1, limit = 50 } = {}) {
    await mockDb.delay(180, 350);
    const list = mockDb.bids
      .filter((b) => b.auction === auctionId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((b) => mockDb.hydrateBid(b));

    const total = list.length;
    const start = (page - 1) * limit;
    return {
      items: list.slice(start, start + limit),
      total,
      page,
      limit,
    };
  },

  async getMyBids({ status = 'all' } = {}) {
    await mockDb.delay(240, 440);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    // Aggregate per auction where the buyer has bid
    const myBids = mockDb.bids.filter((b) => b.bidder === current._id);
    const auctionIds = [...new Set(myBids.map((b) => b.auction))];

    let rows = auctionIds
      .map((auctionId) => {
        const raw = mockDb.auctions.find((a) => a._id === auctionId);
        if (!raw) return null;
        const auctionBids = myBids
          .filter((b) => b.auction === auctionId)
          .sort((a, b) => b.amount - a.amount);
        const topBid = auctionBids[0];
        const isEnded = raw.status === AUCTION_STATUS.ENDED;
        const isWinning = !isEnded && raw.highestBidder === current._id;
        const isWon = isEnded && raw.winner === current._id;

        let bidStatus = 'outbid';
        if (isWon) bidStatus = 'won';
        else if (isEnded) bidStatus = 'lost';
        else if (isWinning) bidStatus = 'winning';

        return {
          _id: topBid._id,
          auction: mockDb.hydrateAuction(raw),
          yourHighestBid: topBid.amount,
          bidCountByYou: auctionBids.length,
          lastBidAt: topBid.createdAt,
          bidStatus,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.lastBidAt).getTime() - new Date(a.lastBidAt).getTime());

    if (status && status !== 'all') {
      if (status === 'ended') {
        rows = rows.filter((r) => r.bidStatus === 'won' || r.bidStatus === 'lost');
      } else {
        rows = rows.filter((r) => r.bidStatus === status);
      }
    }

    return { items: rows };
  },

  async getSellerBids({ page = 1, limit = 12 } = {}) {
    await mockDb.delay(240, 440);
    mockDb.syncAuctionLifecycle();
    const current = mockDb.getCurrentUser();
    if (!current) {
      throw new ApiError({ status: 401, code: 'UNAUTHORIZED', message: 'Please log in.' });
    }

    const sellerAuctionIds = new Set(
      mockDb.auctions.filter((a) => a.seller === current._id).map((a) => a._id)
    );

    const allBids = mockDb.bids
      .filter((b) => sellerAuctionIds.has(b.auction))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((b) => mockDb.hydrateBid(b, true));

    const total = allBids.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIdx = (safePage - 1) * limit;

    return {
      items: allBids.slice(startIdx, startIdx + limit),
      page: safePage,
      limit,
      total,
      totalPages,
    };
  },
};
