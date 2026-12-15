# BidX — Online Mini Auction Platform (Frontend)

BidX is a modern, backend-ready React + Tailwind CSS frontend for a curated online mini-auction marketplace tailored for Indian Rupees (INR).

---
vercel link:
https://mini-auction-platform.vercel.app/
## Overview

- **Three Role Workspaces:** Dedicated dashboards and flows for **Buyers**, **Sellers**, and **Administrators**, alongside a public marketplace.
- **Real-Time Auction Experience (Simulated):** Live countdowns driven by a single shared global ticker, quick-bid chips, confirmation modal, bid history ledger, and simulated competing bids via `mockSocket.js`.
- **Backend-Ready Service Contract:** Every API call lives behind `src/services/` with both mock implementations (`src/services/mock/`) and real REST endpoints (`src/services/*.js`) ready to toggle via `VITE_USE_MOCK=false`.

---

## Prerequisites

- **Node.js** v18+ (tested on v24.18.0)
- **npm** v9+

---

## Install, Run, and Build

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Environment Variables

Copy `.env.example` to `.env` when customizing:

| Variable | Default | Description |
|---|---|---|
| `VITE_USE_MOCK` | `true` | Uses in-memory mock database and simulated live socket when `true` |
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Express REST API base URL when `VITE_USE_MOCK=false` |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Socket.IO server URL for live auction rooms |

---

## Demo Credentials

All demo accounts share the same password: **`Password123`**

| Role | Email | Password | Landing Route |
|---|---|---|---|
| Buyer | `buyer@bidx.demo` | `Password123` | `/buyer` |
| Seller | `seller@bidx.demo` | `Password123` | `/seller` |
| Admin | `admin@bidx.demo` | `Password123` | `/admin` |

Quick-fill buttons are available directly on the `/login` page when `VITE_USE_MOCK=true`.

---

## Folder Structure

```
bidx-frontend/
  index.html
  tailwind.config.js          # Design system tokens (colors, fonts, shadows, radii)
  .env.example
  src/
    assets/                   # SVG brand & fallback product artwork
    components/
      common/                 # Reusable primitives (Button, Modal, DataTable, StatCard, Toast, etc.)
      layout/                 # PublicLayout, AuthLayout, DashboardLayout, Navbar, Sidebar, Guards
      auction/                # AuctionCard, BidPanel, CountdownTimer, FilterPanel, ImageGallery, etc.
      dashboard/              # MiniChart, ActivityFeed, RecentBidsList, EndingSoonList
      forms/                  # LoginForm, RegisterForm, AuctionForm, ImageUploader, FormField
      landing/                # Hero, FeaturedAuctions, HowItWorks, CategoryGrid, TrustStats, CTABand
    context/                  # AuthContext, ToastContext, WatchlistContext, SidebarContext
    data/                     # Isolated MongoDB-shaped mock fixtures (consumed only by services/mock)
    hooks/                    # useAuth, useAuctions, useAuction, useCountdown, useLiveAuction, etc.
    pages/                    # Lazy-loaded pages across public/, auth/, buyer/, seller/, admin/
    services/                 # apiClient, REST services, mock/* implementations, realtime/socketClient
    utils/                    # formatINR, formatDate, validators, bidRules, filters, sorters, storage
```

---

## How Mock Mode Works & Switching to the Real Backend

1. **Mock Mode (`VITE_USE_MOCK=true`):**
   - `src/services/index.js` exports `mock*Service` implementations backed by an in-memory `MockDatabase` (`src/services/mock/mockDb.js`) seeded from `src/data/`.
   - Artificial latency (240–520ms) exercises loading skeletons. You can simulate network errors in the browser console via `window.__BIDX_SIMULATE_ERROR__ = true`.
   - `src/services/realtime/mockSocket.js` emits simulated competing bids (`bid:new` and `notification:new`) every 9–20 seconds on live auctions.
2. **Switching to MERN Backend (`VITE_USE_MOCK=false`):**
   - Ensure `bidx-backend` is running on `http://localhost:5000` (see `../bidx-backend/README.md`).
   - `.env` is configured with `VITE_USE_MOCK=false`, `VITE_API_BASE_URL=http://localhost:5000/api`, and `VITE_SOCKET_URL=http://localhost:5000`.
   - `src/services/realtime/socketClient.js` connects to Socket.IO (`socket.io-client`) with optional JWT auth and re-joins auction rooms on reconnect.
   - Set `VITE_USE_MOCK=true` in `.env` at any time to switch back to the in-memory mock mode.

---

## Known Limitations

- **Simulation Only:** Client-side bid validation (`bidRules.js`), route guards (`ProtectedRoute`, `RoleRoute`), and mock auction closing are for UX demonstration only. A real backend must authoritatively validate bids, enforce RBAC, manage concurrency/race conditions, and determine winners.
- **In-Memory Mutations:** Creating listings, placing bids, and admin approvals mutate an in-memory mock store for the current browser tab session and reset on full page reload (except the demo auth session persisted in `localStorage` via `storage.js`).
- **Placeholder External Photography:** Product photos use curated Unsplash URLs with a local SVG fallback (`ImageWithFallback`).
