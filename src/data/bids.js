import { AUCTIONS } from './auctions';

const BUYER_POOL = [
  'u_65f1a0000000000000000002',
  'u_65f1a0000000000000000003',
  'u_65f1a0000000000000000004',
  'u_65f1a0000000000000000005',
  'u_65f1a0000000000000000006',
  'u_65f1a0000000000000000007',
  'u_65f1a0000000000000000008',
  'u_65f1a0000000000000000010',
  'u_65f1a0000000000000000011',
  'u_65f1a0000000000000000012',
  'u_65f1a0000000000000000013',
];

const DEMO_BUYER = 'u_65f1a0000000000000000001';

// Auctions where Demo Buyer participated and was outbid
const DEMO_OUTBID_AUCTIONS = new Set([
  'a_65f2b0000000000000000002',
  'a_65f2b0000000000000000004',
]);

function generateBidsForAuctions() {
  const bids = [];
  let seq = 1;

  for (const auction of AUCTIONS) {
    if (!auction.bidCount || auction.bidCount <= 0) continue;

    const count = auction.bidCount;
    const start = auction.startingPrice;
    const end = auction.currentBid;
    const minInc = auction.minIncrement;
    const startMs = new Date(auction.startTime).getTime();
    const spanEndMs = Math.min(Date.now() - 2 * 60 * 1000, new Date(auction.endTime).getTime());
    const safeSpan = Math.max(spanEndMs - startMs, count * 5 * 60 * 1000);

    // Build strictly increasing amounts ending at `end`
    const amounts = [];
    if (count === 1) {
      amounts.push(end);
    } else {
      const totalGain = end - start;
      // Ensure each step >= minInc where possible
      for (let i = 0; i < count; i++) {
        if (i === 0) {
          amounts.push(start);
        } else if (i === count - 1) {
          amounts.push(end);
        } else {
          const progress = i / (count - 1);
          const raw = start + Math.round((totalGain * progress) / minInc) * minInc;
          const prev = amounts[i - 1];
          amounts.push(Math.min(end - (count - 1 - i) * minInc, Math.max(prev + minInc, raw)));
        }
      }
    }

    for (let i = 0; i < count; i++) {
      const isLast = i === count - 1;
      let bidder;
      if (isLast && auction.highestBidder) {
        bidder = auction.highestBidder;
      } else if (DEMO_OUTBID_AUCTIONS.has(auction._id) && i === count - 2) {
        bidder = DEMO_BUYER;
      } else {
        const candidate = BUYER_POOL[(seq + i) % BUYER_POOL.length];
        bidder = candidate === auction.highestBidder ? BUYER_POOL[(seq + i + 1) % BUYER_POOL.length] : candidate;
      }

      const createdAt = new Date(
        startMs + Math.round((safeSpan * (i + 1)) / (count + 0.5))
      ).toISOString();

      bids.push({
        _id: `b_65f3c${String(seq).padStart(19, '0')}`,
        auction: auction._id,
        bidder,
        amount: amounts[i],
        createdAt,
        isWinning: isLast,
      });
      seq += 1;
    }
  }

  return bids.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const BIDS = generateBidsForAuctions();
