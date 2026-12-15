import { useEffect, useRef } from 'react';
import { socketClient } from '../services';
import { useAuth } from './useAuth';
import { useToast } from './useToast';
import { formatINR } from '../utils/formatCurrency';

export function useLiveAuction(auctionId, { isLive = true, onBidReceived, onAuctionEnded } = {}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const onBidRef = useRef(onBidReceived);
  const onEndRef = useRef(onAuctionEnded);
  onBidRef.current = onBidReceived;
  onEndRef.current = onAuctionEnded;

  useEffect(() => {
    if (!auctionId || !isLive) return undefined;

    socketClient.joinAuction(auctionId);

    const offBid = socketClient.on('bid:new', (payload) => {
      if (payload.auctionId !== auctionId) return;
      onBidRef.current?.(payload);
      if (user?._id && payload.previousLeader === user._id && payload.highestBidder !== user._id) {
        toast.warning(`You were outbid! Current highest bid is now ${formatINR(payload.currentBid)}.`, {
          title: 'Outbid Alert',
        });
      }
    });

    const offEnd = socketClient.on('auction:ended', (payload) => {
      if (payload.auctionId !== auctionId) return;
      onEndRef.current?.(payload);
    });

    return () => {
      offBid();
      offEnd();
      socketClient.leaveAuction(auctionId);
    };
  }, [auctionId, isLive, user?._id, toast]);
}
