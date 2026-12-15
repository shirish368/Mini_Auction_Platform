import { AUCTION_STATUS } from './constants';

export function sortAuctions(auctions, sort = 'ending_soon') {
  const list = [...auctions];

  const statusOrder = {
    [AUCTION_STATUS.LIVE]: 0,
    [AUCTION_STATUS.UPCOMING]: 1,
    [AUCTION_STATUS.ENDED]: 2,
  };

  switch (sort) {
    case 'newly_listed':
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    case 'price_asc':
      return list.sort(
        (a, b) => Number(a.currentBid || a.startingPrice) - Number(b.currentBid || b.startingPrice)
      );
    case 'price_desc':
      return list.sort(
        (a, b) => Number(b.currentBid || b.startingPrice) - Number(a.currentBid || a.startingPrice)
      );
    case 'most_bids':
      return list.sort((a, b) => Number(b.bidCount || 0) - Number(a.bidCount || 0));
    case 'most_watched':
      return list.sort((a, b) => Number(b.watchersCount || 0) - Number(a.watchersCount || 0));
    case 'ending_soon':
    default:
      return list.sort((a, b) => {
        const rankDiff = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
        if (rankDiff !== 0) return rankDiff;
        if (a.status === AUCTION_STATUS.ENDED && b.status === AUCTION_STATUS.ENDED) {
          return new Date(b.endTime).getTime() - new Date(a.endTime).getTime();
        }
        return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
      });
  }
}
