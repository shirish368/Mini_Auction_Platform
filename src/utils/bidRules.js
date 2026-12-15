// SIMULATION ONLY: replaced by backend logic. Do not rely on this for correctness.
// Used only for instant client-side UX hints; the backend validates and records all bids authoritatively.

import { AUCTION_STATUS, ROLES } from './constants';
import { formatINR } from './formatCurrency';

export function getMinNextBid(auction) {
  if (!auction) return 0;
  if (!auction.bidCount || auction.bidCount === 0) {
    return Number(auction.startingPrice || 0);
  }
  return Number(auction.currentBid || 0) + Number(auction.minIncrement || 0);
}

export function getQuickBidAmounts(auction) {
  if (!auction) return [];
  const minNext = getMinNextBid(auction);
  const inc = Number(auction.minIncrement || 100);
  return [
    { label: 'Min Bid', amount: minNext },
    { label: `+2× (${formatINR(inc * 2)})`, amount: minNext + inc },
    { label: `+5× (${formatINR(inc * 5)})`, amount: minNext + inc * 4 },
  ];
}

export function validateBidAmount(auction, rawAmount, currentUser) {
  if (!auction) {
    return { valid: false, error: 'Auction unavailable.', warning: null };
  }
  if (!currentUser) {
    return { valid: false, error: 'Please log in as a buyer to place a bid.', warning: null };
  }
  if (currentUser.role !== ROLES.BUYER) {
    return { valid: false, error: 'Only buyer accounts can place bids.', warning: null };
  }
  const sellerId = typeof auction.seller === 'object' ? auction.seller?._id : auction.seller;
  if (sellerId && sellerId === currentUser._id) {
    return { valid: false, error: 'You cannot bid on your own listing.', warning: null };
  }
  if (auction.status !== AUCTION_STATUS.LIVE) {
    return { valid: false, error: 'This auction is not currently accepting bids.', warning: null };
  }
  if (rawAmount === '' || rawAmount === null || rawAmount === undefined) {
    return { valid: false, error: 'Enter a bid amount.', warning: null };
  }

  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0) {
    return { valid: false, error: 'Enter a valid whole-rupee bid amount.', warning: null };
  }

  const minNext = getMinNextBid(auction);
  if (amount < minNext) {
    return {
      valid: false,
      error: `Minimum valid bid is ${formatINR(minNext)}.`,
      warning: null,
    };
  }

  const baseline = Math.max(Number(auction.currentBid || 0), Number(auction.startingPrice || 0));
  const ceiling = baseline * 10;
  let warning = null;
  if (baseline > 0 && amount > ceiling) {
    warning = `This bid is more than 10× the current price (${formatINR(baseline)}). Double-check before confirming.`;
  }

  return { valid: true, error: null, warning };
}
