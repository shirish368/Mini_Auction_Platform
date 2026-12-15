import { useEffect, useRef, useState } from 'react';
import { getTimeRemaining } from '../utils/timeRemaining';

// Single shared global 1s ticker so pages with many AuctionCards use one interval total.
const subscribers = new Set();
let globalTimerId = null;

function subscribeTicker(callback) {
  subscribers.add(callback);
  if (!globalTimerId) {
    globalTimerId = setInterval(() => {
      subscribers.forEach((cb) => cb());
    }, 1000);
  }
  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0 && globalTimerId) {
      clearInterval(globalTimerId);
      globalTimerId = null;
    }
  };
}

export function useCountdown(endTime, { onExpire, serverTimeOffsetMs = 0 } = {}) {
  const [remaining, setRemaining] = useState(() =>
    getTimeRemaining(endTime, serverTimeOffsetMs)
  );
  const expiredFiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    expiredFiredRef.current = false;
    const initial = getTimeRemaining(endTime, serverTimeOffsetMs);
    setRemaining(initial);

    if (initial.isExpired) {
      return undefined;
    }

    const unsubscribe = subscribeTicker(() => {
      const next = getTimeRemaining(endTime, serverTimeOffsetMs);
      setRemaining(next);
      if (next.isExpired && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onExpireRef.current?.();
      }
    });

    return unsubscribe;
  }, [endTime, serverTimeOffsetMs]);

  return remaining;
}
