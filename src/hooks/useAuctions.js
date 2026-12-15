import { useCallback, useEffect, useState } from 'react';
import { auctionService } from '../services';

export function useAuctions(params) {
  const [state, setState] = useState({
    items: [],
    page: 1,
    limit: params?.limit || 9,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const serializedParams = JSON.stringify(params || {});

  const fetchAuctions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(serializedParams);
      const res = await auctionService.getAuctions(parsed);
      setState({
        items: res.items || [],
        page: res.page || 1,
        limit: res.limit || parsed.limit || 9,
        total: res.total || 0,
        totalPages: res.totalPages || 1,
      });
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchAuctions();
  }, [fetchAuctions]);

  return {
    ...state,
    isLoading,
    error,
    refetch: fetchAuctions,
  };
}
