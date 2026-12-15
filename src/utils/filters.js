import { AUCTION_STATUS } from './constants';

export function filterAuctions(auctions, filters = {}) {
  const {
    q = '',
    categories = [],
    status = 'all',
    minPrice = '',
    maxPrice = '',
    condition = 'all',
  } = filters;

  const query = String(q).trim().toLowerCase();
  const min = minPrice !== '' && Number.isFinite(Number(minPrice)) ? Number(minPrice) : null;
  const max = maxPrice !== '' && Number.isFinite(Number(maxPrice)) ? Number(maxPrice) : null;
  const now = Date.now();

  return auctions.filter((item) => {
    // Public explore excludes draft, pending_approval, rejected, cancelled unless explicitly queried
    const publicStatuses = [AUCTION_STATUS.LIVE, AUCTION_STATUS.UPCOMING, AUCTION_STATUS.ENDED];
    if (!publicStatuses.includes(item.status)) {
      return false;
    }

    if (query) {
      const sellerName = typeof item.seller === 'object' ? item.seller?.name || '' : '';
      const haystack = `${item.title} ${item.description} ${item.categoryName || ''} ${sellerName}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (categories && categories.length > 0) {
      const matchesCat = categories.includes(item.category) || categories.includes(item.categorySlug);
      if (!matchesCat) return false;
    }

    if (status && status !== 'all') {
      if (status === 'ending_soon') {
        const endMs = new Date(item.endTime).getTime();
        const isEndingSoon = item.status === AUCTION_STATUS.LIVE && endMs - now > 0 && endMs - now <= 24 * 60 * 60 * 1000;
        if (!isEndingSoon) return false;
      } else if (item.status !== status) {
        return false;
      }
    }

    if (condition && condition !== 'all' && item.condition !== condition) {
      return false;
    }

    const effectivePrice = Number(item.currentBid || item.startingPrice || 0);
    if (min !== null && effectivePrice < min) return false;
    if (max !== null && effectivePrice > max) return false;

    return true;
  });
}
