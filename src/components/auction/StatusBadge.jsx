import { AUCTION_STATUS, STATUS_LABELS } from '../../utils/constants';
import { Badge } from '../common/Badge';

export function StatusBadge({ status, endTime, className }) {
  const isEndingSoon =
    status === AUCTION_STATUS.LIVE &&
    endTime &&
    new Date(endTime).getTime() - Date.now() > 0 &&
    new Date(endTime).getTime() - Date.now() <= 60 * 60 * 1000;

  if (status === AUCTION_STATUS.LIVE) {
    if (isEndingSoon) {
      return (
        <Badge tone="live" dot pulse className={className}>
          Ending soon
        </Badge>
      );
    }
    return (
      <Badge tone="success" dot pulse className={className}>
        Live
      </Badge>
    );
  }

  const toneMap = {
    [AUCTION_STATUS.UPCOMING]: 'brand',
    [AUCTION_STATUS.ENDED]: 'default',
    [AUCTION_STATUS.PENDING_APPROVAL]: 'warning',
    [AUCTION_STATUS.REJECTED]: 'danger',
    [AUCTION_STATUS.DRAFT]: 'default',
    [AUCTION_STATUS.CANCELLED]: 'danger',
  };

  return (
    <Badge tone={toneMap[status] || 'default'} className={className}>
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}
