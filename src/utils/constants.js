export const ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
};

export const AUCTION_STATUS = {
  DRAFT: 'draft',
  PENDING_APPROVAL: 'pending_approval',
  REJECTED: 'rejected',
  UPCOMING: 'upcoming',
  LIVE: 'live',
  ENDED: 'ended',
  CANCELLED: 'cancelled',
};

export const STATUS_LABELS = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  rejected: 'Rejected',
  upcoming: 'Upcoming',
  live: 'Live',
  ended: 'Ended',
  cancelled: 'Cancelled',
};

export const CONDITION_LABELS = {
  new: 'Brand New',
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
};

export const ROLE_HOME_ROUTES = {
  buyer: '/buyer',
  seller: '/seller',
  admin: '/admin',
};

export const ROUTES = {
  HOME: '/',
  EXPLORE: '/auctions',
  AUCTION_DETAILS: '/auctions/:id',
  HOW_IT_WORKS: '/how-it-works',
  LOGIN: '/login',
  REGISTER: '/register',
  BUYER_DASHBOARD: '/buyer',
  BUYER_BIDS: '/buyer/my-bids',
  BUYER_WATCHLIST: '/buyer/watchlist',
  BUYER_WON: '/buyer/won',
  BUYER_PROFILE: '/buyer/profile',
  SELLER_DASHBOARD: '/seller',
  SELLER_LISTINGS: '/seller/listings',
  SELLER_ADD: '/seller/listings/new',
  SELLER_EDIT: '/seller/listings/:id/edit',
  SELLER_BIDS: '/seller/bids',
  SELLER_PROFILE: '/seller/profile',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_AUCTIONS: '/admin/auctions',
  ADMIN_APPROVALS: '/admin/approvals',
  ADMIN_REPORTS: '/admin/reports',
};

export const SORT_OPTIONS = [
  { value: 'ending_soon', label: 'Ending soonest' },
  { value: 'newly_listed', label: 'Newly listed' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'most_bids', label: 'Most bids' },
  { value: 'most_watched', label: 'Most watched' },
];

export const DEMO_PASSWORD = 'Password123';
export const MIN_AUCTION_DURATION_MS = 60 * 60 * 1000; // 1 hour
export const MAX_AUCTION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
