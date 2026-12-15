import { useCallback, useEffect, useState } from 'react';
import { bidService } from '../services';

export function useBids({ mode = 'buyer', params = {} } = {}) {
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const serialized = JSON.stringify(params);

  const fetchBids = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(serialized);
      const res =
        mode === 'seller'
          ? await bidService.getSellerBids(parsed)
          : await bidService.getMyBids(parsed);
      setData({
        items: res.items || [],
        total: res.total ?? (res.items || []).length,
        page: res.page || 1,
        totalPages: res.totalPages || 1,
      });
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [mode, serialized]);

  useEffect(() => {
    fetchBids();
  }, [fetchBids]);

  return {
    ...data,
    isLoading,
    error,
    refetch: fetchBids,
  };
}
