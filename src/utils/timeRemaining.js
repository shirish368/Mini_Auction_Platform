export function getTimeRemaining(targetIso, serverTimeOffsetMs = 0) {
  if (!targetIso) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
      isUrgent: false,
      isUnder24Hours: false,
    };
  }

  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now() + serverTimeOffsetMs;
  const totalMs = Math.max(0, targetMs - nowMs);
  const isExpired = totalMs <= 0;

  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    isExpired,
    isUrgent: !isExpired && totalMs <= 60 * 60 * 1000, // under 1 hour
    isUnder24Hours: !isExpired && totalMs <= 24 * 60 * 60 * 1000,
  };
}

export function formatCountdownCompact(remaining) {
  if (!remaining || remaining.isExpired) return 'Ended';
  const { days, hours, minutes, seconds } = remaining;
  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  if (hours > 0) return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  return `${pad(minutes)}m ${pad(seconds)}s`;
}
