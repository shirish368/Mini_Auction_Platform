import { useCallback, useEffect, useState } from 'react';
import { auctionService, bidService } from '../services';

export function useAuction(auctionId) {
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [related, setRelated] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async ({ silent = false } = {}) => {
    if (!auctionId) return;
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const [auctionRes, bidsRes, relatedRes] = await Promise.all([
        auctionService.getById(auctionId),
        bidService.getBidHistory(auctionId),
        auctionService.getRelated(auctionId),
      ]);
      setAuction(auctionRes.auction);
      setBids(bidsRes.items || []);
      setRelated(relatedRes.items || []);
    } catch (err) {
      setError(err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [auctionId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const applyNewBid = useCallback((updatedAuction, newBid) => {
    if (updatedAuction) {
      setAuction(updatedAuction);
    }
    if (newBid) {
      setBids((prev) => {
        if (prev.some((b) => b._id === newBid._id)) return prev;
        const cleared = prev.map((b) => ({ ...b, isWinning: false }));
        return [{ ...newBid, isNew: true }, ...cleared];
      });
    }
  }, []);

  return {
    auction,
    bids,
    related,
    isLoading,
    error,
    refetch: fetchAll,
    setAuction,
    applyNewBid,
  };
}
