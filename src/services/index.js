import { apiAuthService } from './authService';
import { apiUserService } from './userService';
import { apiAuctionService } from './auctionService';
import { apiBidService } from './bidService';
import { apiWatchlistService } from './watchlistService';
import { apiNotificationService } from './notificationService';
import { apiAdminService } from './adminService';

import { mockAuthService } from './mock/mockAuth';
import { mockUserService } from './mock/mockUser';
import { mockAuctionService } from './mock/mockAuction';
import { mockBidService } from './mock/mockBid';
import { mockWatchlistService } from './mock/mockWatchlist';
import { mockNotificationService } from './mock/mockNotification';
import { mockAdminService } from './mock/mockAdmin';

export { socketClient } from './realtime/socketClient';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export const authService = USE_MOCK ? mockAuthService : apiAuthService;
export const userService = USE_MOCK ? mockUserService : apiUserService;
export const auctionService = USE_MOCK ? mockAuctionService : apiAuctionService;
export const bidService = USE_MOCK ? mockBidService : apiBidService;
export const watchlistService = USE_MOCK ? mockWatchlistService : apiWatchlistService;
export const notificationService = USE_MOCK ? mockNotificationService : apiNotificationService;
export const adminService = USE_MOCK ? mockAdminService : apiAdminService;
