// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
// Fake live bid generator used exclusively in mock mode via socketClient.js.

import { AUCTION_STATUS, ROLES } from '../../utils/constants';
import { getMinNextBid } from '../../utils/bidRules';
import { formatINR } from '../../utils/formatCurrency';
import { mockDb } from '../mock/mockDb';

class MockSocketAdapter {
  constructor() {
    this.listeners = new Map();
    this.joinedAuctions = new Map(); // auctionId -> timeoutId
    this.connected = false;
  }

  connect() {
    this.connected = true;
  }

  disconnect() {
    this.connected = false;
    for (const timer of this.joinedAuctions.values()) {
      clearTimeout(timer);
    }
    this.joinedAuctions.clear();
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(handler);
    return () => {
      this.listeners.get(event)?.delete(handler);
    };
  }

  emitLocal(event, payload) {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    handlers.forEach((fn) => {
      try {
        fn(payload);
      } catch {
        // isolate subscriber errors
      }
    });
  }

  joinAuction(auctionId) {
    if (!auctionId || this.joinedAuctions.has(auctionId)) return;
    this.scheduleNextSimulatedBid(auctionId);
  }

  leaveAuction(auctionId) {
    const timer = this.joinedAuctions.get(auctionId);
    if (timer) {
      clearTimeout(timer);
      this.joinedAuctions.delete(auctionId);
    }
  }

  scheduleNextSimulatedBid(auctionId) {
    // Schedule competing bid every 9-20 seconds while auction remains live
    const delayMs = 9000 + Math.floor(Math.random() * 11000);
    const timer = setTimeout(() => {
      if (!this.joinedAuctions.has(auctionId)) return;
      this.triggerSimulatedBid(auctionId);
      // Re-schedule if still live
      const raw = mockDb.auctions.find((a) => a._id === auctionId);
      if (raw && raw.status === AUCTION_STATUS.LIVE && new Date(raw.endTime).getTime() > Date.now()) {
        this.scheduleNextSimulatedBid(auctionId);
      } else {
        this.joinedAuctions.delete(auctionId);
      }
    }, delayMs);

    this.joinedAuctions.set(auctionId, timer);
  }

  triggerSimulatedBid(auctionId) {
    mockDb.syncAuctionLifecycle();
    const auction = mockDb.auctions.find((a) => a._id === auctionId);
    if (!auction || auction.status !== AUCTION_STATUS.LIVE) return;

    const currentUser = mockDb.getCurrentUser();
    const eligibleBuyers = mockDb.users.filter(
      (u) =>
        u.role === ROLES.BUYER &&
        u.status === 'active' &&
        u._id !== auction.seller &&
        u._id !== auction.highestBidder &&
        (!currentUser || u._id !== currentUser._id)
    );

    if (eligibleBuyers.length === 0) return;
    const bidder = eligibleBuyers[Math.floor(Math.random() * eligibleBuyers.length)];

    const minNext = getMinNextBid(auction);
    const bumpMultiplier = Math.random() > 0.72 ? 2 : 1;
    const amount =
      auction.bidCount === 0
        ? auction.startingPrice
        : auction.currentBid + auction.minIncrement * bumpMultiplier;
    const finalAmount = Math.max(minNext, amount);

    const previousLeader = auction.highestBidder;
    for (const b of mockDb.bids) {
      if (b.auction === auctionId && b.isWinning) b.isWinning = false;
    }

    const now = new Date().toISOString();
    const newBid = {
      _id: mockDb.nextId('b'),
      auction: auctionId,
      bidder: bidder._id,
      amount: finalAmount,
      createdAt: now,
      isWinning: true,
    };

    mockDb.bids.unshift(newBid);
    auction.currentBid = finalAmount;
    auction.highestBidder = bidder._id;
    auction.bidCount = (auction.bidCount || 0) + 1;
    auction.updatedAt = now;

    const hydratedBid = mockDb.hydrateBid(newBid);
    const hydratedAuction = mockDb.hydrateAuction(auction);

    this.emitLocal('bid:new', {
      auctionId,
      bid: hydratedBid,
      currentBid: finalAmount,
      bidCount: auction.bidCount,
      highestBidder: bidder._id,
      minNextBid: getMinNextBid(auction),
      previousLeader,
      auction: hydratedAuction,
    });

    if (currentUser && previousLeader === currentUser._id) {
      const notification = {
        _id: mockDb.nextId('n'),
        user: currentUser._id,
        type: 'outbid',
        title: 'You were outbid',
        message: `Someone just placed ${formatINR(finalAmount)} on ${auction.title}.`,
        auction: auctionId,
        isRead: false,
        createdAt: now,
      };
      mockDb.notifications.unshift(notification);
      this.emitLocal('notification:new', { notification });
    }
  }
}

export const mockSocket = new MockSocketAdapter();
