import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppHeader from './components/layout/AppHeader';
import OffersListPage from './pages/offers/OffersListPage';
import OfferDetailPage from './pages/offers/OfferDetailPage';
import StartBookingPage from './pages/bookings/StartBookingPage';
import MyBookingsPage from './pages/bookings/MyBookingsPage';
import BookingDetailPage from './pages/bookings/BookingDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import OfferEditorPage from './pages/admin/OfferEditorPage';
import PaymentSuccessPage from './pages/payments/PaymentSuccessPage';
import PaymentFailurePage from './pages/payments/PaymentFailurePage';
import RequireAuth from './components/auth/RequireAuth';
import RequireAdmin from './components/auth/RequireAdmin';
import ProfileSetupDialog from './components/auth/ProfileSetupDialog';
import ErrorBoundary from './components/errors/ErrorBoundary';
import { useEffect } from 'react';
import { registerServiceWorker } from './pwa/registerServiceWorker';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t bg-muted/30 py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Absa Voyage. Built with ❤️ using{' '}
            <a 
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
      <ProfileSetupDialog />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: OffersListPage,
});

const offersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/offers',
  component: OffersListPage,
});

const offerDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/offers/$offerId',
  component: OfferDetailPage,
});

const startBookingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/booking/start',
  component: () => (
    <RequireAuth>
      <StartBookingPage />
    </RequireAuth>
  ),
});

const myBookingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bookings',
  component: () => (
    <RequireAuth>
      <MyBookingsPage />
    </RequireAuth>
  ),
});

const bookingDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bookings/$bookingId',
  component: () => (
    <RequireAuth>
      <BookingDetailPage />
    </RequireAuth>
  ),
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <RequireAuth>
      <RequireAdmin>
        <AdminDashboardPage />
      </RequireAdmin>
    </RequireAuth>
  ),
});

const offerEditorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/offers/$offerId',
  component: () => (
    <RequireAuth>
      <RequireAdmin>
        <OfferEditorPage />
      </RequireAdmin>
    </RequireAuth>
  ),
});

const offerCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/offers/new',
  component: () => (
    <RequireAuth>
      <RequireAdmin>
        <OfferEditorPage />
      </RequireAdmin>
    </RequireAuth>
  ),
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailurePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  offersRoute,
  offerDetailRoute,
  startBookingRoute,
  myBookingsRoute,
  bookingDetailRoute,
  adminDashboardRoute,
  offerEditorRoute,
  offerCreateRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ErrorBoundary>
        <RouterProvider router={router} />
        <Toaster />
      </ErrorBoundary>
    </ThemeProvider>
  );
}
