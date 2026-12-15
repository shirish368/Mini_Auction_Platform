import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { ROLES, ROUTES } from './utils/constants';
import { ToastContainer } from './components/common/ToastContainer';
import { Skeleton } from './components/common/Skeleton';
import { PublicLayout } from './components/layout/PublicLayout';
import { AuthLayout } from './components/layout/AuthLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { RoleRoute } from './components/layout/RoleRoute';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const ExploreAuctionsPage = lazy(() => import('./pages/public/ExploreAuctionsPage'));
const AuctionDetailsPage = lazy(() => import('./pages/public/AuctionDetailsPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

const BuyerDashboardPage = lazy(() => import('./pages/buyer/BuyerDashboardPage'));
const MyBidsPage = lazy(() => import('./pages/buyer/MyBidsPage'));
const WatchlistPage = lazy(() => import('./pages/buyer/WatchlistPage'));
const WonAuctionsPage = lazy(() => import('./pages/buyer/WonAuctionsPage'));
const ProfilePage = lazy(() => import('./pages/buyer/ProfilePage'));

const SellerDashboardPage = lazy(() => import('./pages/seller/SellerDashboardPage'));
const MyListingsPage = lazy(() => import('./pages/seller/MyListingsPage'));
const AddAuctionPage = lazy(() => import('./pages/seller/AddAuctionPage'));
const EditAuctionPage = lazy(() => import('./pages/seller/EditAuctionPage'));
const SellerBidsPage = lazy(() => import('./pages/seller/SellerBidsPage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const AuctionManagementPage = lazy(() => import('./pages/admin/AuctionManagementPage'));
const ListingApprovalsPage = lazy(() => import('./pages/admin/ListingApprovalsPage'));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage'));

function PageSkeletonFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname !== ROUTES.HOW_IT_WORKS) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <WatchlistProvider>
            <ScrollToTop />
            <Suspense fallback={<PageSkeletonFallback />}>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path={ROUTES.HOME} element={<LandingPage />} />
                  <Route path={ROUTES.HOW_IT_WORKS} element={<LandingPage />} />
                  <Route path={ROUTES.EXPLORE} element={<ExploreAuctionsPage />} />
                  <Route path={ROUTES.AUCTION_DETAILS} element={<AuctionDetailsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Auth Routes */}
                <Route element={<AuthLayout />}>
                  <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                  <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
                </Route>

                {/* Buyer Protected Routes */}
                <Route
                  path="/buyer"
                  element={
                    <ProtectedRoute>
                      <RoleRoute role={ROLES.BUYER}>
                        <DashboardLayout />
                      </RoleRoute>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<BuyerDashboardPage />} />
                  <Route path="my-bids" element={<MyBidsPage />} />
                  <Route path="watchlist" element={<WatchlistPage />} />
                  <Route path="won" element={<WonAuctionsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>

                {/* Seller Protected Routes */}
                <Route
                  path="/seller"
                  element={
                    <ProtectedRoute>
                      <RoleRoute role={ROLES.SELLER}>
                        <DashboardLayout />
                      </RoleRoute>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<SellerDashboardPage />} />
                  <Route path="listings" element={<MyListingsPage />} />
                  <Route path="listings/new" element={<AddAuctionPage />} />
                  <Route path="listings/:id/edit" element={<EditAuctionPage />} />
                  <Route path="bids" element={<SellerBidsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>

                {/* Admin Protected Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <RoleRoute role={ROLES.ADMIN}>
                        <DashboardLayout />
                      </RoleRoute>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="users" element={<UserManagementPage />} />
                  <Route path="auctions" element={<AuctionManagementPage />} />
                  <Route path="approvals" element={<ListingApprovalsPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                </Route>
              </Routes>
            </Suspense>
            <ToastContainer />
          </WatchlistProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
