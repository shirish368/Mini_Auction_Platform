import { apiRequest } from './apiClient';
import { USE_MOCK, auctionService, bidService, userService, watchlistService } from './index';
import { ROLES, ROUTES } from '../utils/constants';
import { formatINR } from '../utils/formatCurrency';

function extractMaxPrice(text) {
  const match = text.match(/(?:under|below|less than|within|max|upto|up to)\s*₹?\s*([\d,]+)/i);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(num) && num > 0 ? num : null;
}

function auctionLinks(items = []) {
  return items.map((a) => ({
    label: a.title,
    meta: `${formatINR(a.bidCount > 0 ? a.currentBid : a.startingPrice)} · ${a.bidCount} bids`,
    to: `/auctions/${a._id}`,
  }));
}

export function getQuickPrompts(user) {
  if (user?.role === ROLES.SELLER) {
    return [
      'Check my listing statuses',
      'Show recent bids received',
      'Tips to get approved faster',
      'When are edits locked?',
    ];
  }

  if (user?.role === ROLES.BUYER) {
    return [
      'Show my active bids',
      'Live auctions ending soon',
      'Find deals under ₹25,000',
      'How do bid increments work?',
    ];
  }

  return [
    'Live auctions ending soon',
    'Find deals under ₹25,000',
    'How does bidding work?',
    'How do I start selling?',
  ];
}

export async function askAssistant({ message, history = [], user }) {
  if (!USE_MOCK) {
    try {
      const compactHistory = (Array.isArray(history) ? history : [])
        .filter((m) => m && m.id !== 'msg_welcome' && typeof m.text === 'string' && m.text.trim())
        .slice(-6)
        .map((m) => ({
          sender: m.sender === 'user' ? 'user' : 'bot',
          text: m.text.trim(),
        }));

      return await apiRequest('/assistant', {
        method: 'POST',
        body: { message, history: compactHistory },
      });
    } catch (err) {
      // If server is unreachable (status 0), fall back to client helper gracefully
      if (err?.status && err.status !== 0 && err.status < 500) {
        throw err;
      }
    }
  }

  const raw = String(message || '').trim();
  const q = raw.toLowerCase();

  if (!raw) {
    return { text: 'Ask me about live auctions, your bids, seller listings, or marketplace rules.' };
  }

  // Greetings
  if (/^(hi|hello|hey|namaste|yo)\b/.test(q)) {
    const first = user?.name ? `, ${user.name.split(' ')[0]}` : '';
    const roleHint =
      user?.role === ROLES.SELLER
        ? 'I can check your listing statuses, summarize recent bids received, or explain approval and editing rules.'
        : 'I can find live auctions, filter deals by budget, check your active bids/watchlist, or explain bidding rules.';
    return {
      text: `Hello${first}! I’m the BidX Assistant. ${roleHint}`,
    };
  }

  // Seller-specific queries
  if (q.includes('listing') || q.includes('pending') || q.includes('rejected') || q.includes('my products')) {
    if (user?.role !== ROLES.SELLER) {
      return {
        text: 'Seller listing tracking is available when signed in with a Seller account. You can create or switch to a Seller account from registration.',
        links: [{ label: 'Register as a Seller', to: `${ROUTES.REGISTER}?role=seller` }],
      };
    }
    const res = await auctionService.getSellerListings({ limit: 25 });
    const items = res.items || [];
    if (items.length === 0) {
      return {
        text: 'You do not have any auction listings yet. Create your first listing to submit it for admin approval.',
        links: [{ label: 'Create New Auction', to: ROUTES.SELLER_ADD }],
      };
    }
    const counts = items.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {});
    const summary = Object.entries(counts)
      .map(([status, count]) => `${count} ${status.replace('_', ' ')}`)
      .join(', ');
    return {
      text: `You currently have ${items.length} listings (${summary}).`,
      links: [
        ...auctionLinks(items.slice(0, 3)),
        { label: 'Manage All My Listings', to: ROUTES.SELLER_LISTINGS },
      ],
    };
  }

  if (q.includes('bids received') || (user?.role === ROLES.SELLER && q.includes('bid'))) {
    if (user?.role !== ROLES.SELLER) {
      return {
        text: 'Sign in with a Seller account to view incoming bids across your listings.',
        links: [{ label: 'Explore Live Auctions', to: ROUTES.EXPLORE }],
      };
    }
    const res = await bidService.getSellerBids({ limit: 4 });
    const items = res.items || [];
    if (items.length === 0) {
      return {
        text: 'No bids have been placed on your listings yet.',
        links: [{ label: 'View My Listings', to: ROUTES.SELLER_LISTINGS }],
      };
    }
    return {
      text: `Here are the ${items.length} most recent bids placed on your auctions:`,
      links: items.map((b) => ({
        label: b.auctionDetails?.title || 'Auction item',
        meta: `${formatINR(b.amount)} by ${b.bidderMasked}`,
        to: `/auctions/${b.auction}`,
      })),
    };
  }

  if (q.includes('approve') || q.includes('approval') || q.includes('start selling') || q.includes('sell')) {
    return {
      text: 'New seller listings enter Pending Approval first. To get approved quickly: upload 1–5 clear photos (JPG/PNG/WebP), write at least 30 characters describing condition and accessories, and set a realistic starting price (min ₹100) and duration (1 hour to 30 days).',
      links: [
        user?.role === ROLES.SELLER
          ? { label: 'Add New Auction', to: ROUTES.SELLER_ADD }
          : { label: 'Start Selling on BidX', to: `${ROUTES.REGISTER}?role=seller` },
      ],
    };
  }

  if (q.includes('edit') || q.includes('locked') || q.includes('delete')) {
    return {
      text: 'Before any bids arrive, you can edit all listing details or delete the listing. Once an auction receives bids (or goes live), category, starting price, minimum increment, and schedule are locked—and listings with bids cannot be deleted.',
      links:
        user?.role === ROLES.SELLER
          ? [{ label: 'Open My Listings', to: ROUTES.SELLER_LISTINGS }]
          : [],
    };
  }

  // Buyer-specific queries
  if (q.includes('my bid') || q.includes('active bid') || q.includes('winning') || q.includes('outbid')) {
    if (user?.role !== ROLES.BUYER) {
      return {
        text: 'Active bid tracking is available for logged-in Buyer accounts.',
        links: [{ label: 'Sign in as Buyer', to: ROUTES.LOGIN }],
      };
    }
    const res = await bidService.getMyBids({ status: 'all' });
    const rows = res.items || [];
    if (rows.length === 0) {
      return {
        text: 'You have not placed any bids yet. Browse live auctions to start bidding!',
        links: [{ label: 'Explore Auctions', to: ROUTES.EXPLORE }],
      };
    }
    const winning = rows.filter((r) => r.bidStatus === 'winning').length;
    const outbid = rows.filter((r) => r.bidStatus === 'outbid').length;
    const won = rows.filter((r) => r.bidStatus === 'won').length;
    return {
      text: `You have participated in ${rows.length} auctions: ${winning} winning, ${outbid} outbid, and ${won} won.`,
      links: [
        ...rows.slice(0, 3).map((r) => ({
          label: r.auction.title,
          meta: `Your max: ${formatINR(r.yourHighestBid)} (${r.bidStatus})`,
          to: `/auctions/${r.auction._id}`,
        })),
        { label: 'View All My Bids', to: ROUTES.BUYER_BIDS },
      ],
    };
  }

  if (q.includes('watchlist') || q.includes('saved')) {
    if (!user) {
      return {
        text: 'Log in to save and view auctions on your watchlist.',
        links: [{ label: 'Sign In', to: ROUTES.LOGIN }],
      };
    }
    const res = await watchlistService.getWatchlist();
    const items = res.items || [];
    if (items.length === 0) {
      return {
        text: 'Your watchlist is empty. Tap the heart icon on any auction to watch it.',
        links: [{ label: 'Explore Auctions', to: ROUTES.EXPLORE }],
      };
    }
    return {
      text: `You are currently watching ${items.length} ${items.length === 1 ? 'auction' : 'auctions'}:`,
      links: auctionLinks(items.slice(0, 4)),
    };
  }

  if (q.includes('won') || q.includes('winner')) {
    if (user?.role === ROLES.BUYER) {
      const res = await userService.getWonAuctions();
      const items = res.items || [];
      return items.length > 0
        ? {
            text: `You have won ${items.length} ${items.length === 1 ? 'auction' : 'auctions'}!`,
            links: items.slice(0, 4).map((a) => ({
              label: a.title,
              meta: `Final: ${formatINR(a.finalPrice || a.currentBid)} · ${a.paymentStatus || 'pending'}`,
              to: `/auctions/${a._id}`,
            })),
          }
        : {
            text: 'You have not won any auctions yet. When a countdown hits zero with you as the highest valid bidder, it will appear in Won Auctions.',
            links: [{ label: 'Explore Live Auctions', to: ROUTES.EXPLORE }],
          };
    }
    return {
      text: 'The highest valid bidder at the moment the countdown hits zero automatically wins the auction.',
    };
  }

  // Price-based live deals
  const maxPrice = extractMaxPrice(q);
  if (maxPrice !== null) {
    const res = await auctionService.getAuctions({
      status: 'live',
      maxPrice,
      sort: 'ending_soon',
      limit: 4,
    });
    const items = res.items || [];
    return items.length > 0
      ? {
          text: `Found ${res.total} live ${res.total === 1 ? 'auction' : 'auctions'} at or under ${formatINR(maxPrice)}:`,
          links: [
            ...auctionLinks(items),
            { label: `See all under ${formatINR(maxPrice)}`, to: `${ROUTES.EXPLORE}?status=live&max=${maxPrice}` },
          ],
        }
      : {
          text: `No live auctions are currently priced under ${formatINR(maxPrice)}.`,
          links: [{ label: 'Browse All Live Auctions', to: `${ROUTES.EXPLORE}?status=live` }],
        };
  }

  // Ending soon
  if (q.includes('ending soon') || q.includes('closing') || q.includes('urgent') || q.includes('live auction')) {
    const res = await auctionService.getAuctions({
      status: 'ending_soon',
      sort: 'ending_soon',
      limit: 4,
    });
    const items = res.items || [];
    if (items.length > 0) {
      return {
        text: `Here are ${items.length} live auctions closing within 24 hours:`,
        links: [
          ...auctionLinks(items),
          { label: 'View All Ending Soon', to: `${ROUTES.EXPLORE}?status=ending_soon` },
        ],
      };
    }
    const fallback = await auctionService.getAuctions({ status: 'live', sort: 'ending_soon', limit: 4 });
    return {
      text: 'Here are the next live auctions closing soonest:',
      links: auctionLinks(fallback.items || []),
    };
  }

  // Bidding rules & increments
  if (q.includes('increment') || q.includes('minimum') || q.includes('rule') || q.includes('how does bidding')) {
    return {
      text: 'On BidX: the first bid on an item must be at least the starting price. Every subsequent bid must be at least (current highest bid + minimum increment). All bids are binding and processed atomically on the server.',
      links: [{ label: 'Explore Live Auctions', to: ROUTES.EXPLORE }],
    };
  }

  // Keyword search fallback on marketplace
  const cleanedSearch = raw
    .replace(/^(find|search|show|look for|any|get me)\s+/i, '')
    .trim();

  if (cleanedSearch.length >= 2) {
    const res = await auctionService.getAuctions({ q: cleanedSearch, limit: 4 });
    if ((res.items || []).length > 0) {
      return {
        text: `I found ${res.total} matching ${res.total === 1 ? 'auction' : 'auctions'} for "${cleanedSearch}":`,
        links: [
          ...auctionLinks(res.items),
          { label: `Open search in Explore`, to: `${ROUTES.EXPLORE}?q=${encodeURIComponent(cleanedSearch)}` },
        ],
      };
    }
  }

  return {
    text: 'I can help you search live auctions (e.g. "MacBook", "deals under ₹25,000", "ending soon"), check your buyer bids/watchlist, or check your seller listings and approval rules.',
    links: [{ label: 'Explore Auctions', to: ROUTES.EXPLORE }],
  };
}
