import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { AnimatePresence } from "framer-motion";
import MobileBottomNav from "@/components/MobileBottomNav";
import ProtectedRoute from "@/components/ProtectedRoute";
import SitiketChat from "@/components/SitiketChat";
import ErrorBoundary from "@/components/ErrorBoundary";

// Critical path — loaded eagerly
import Index from "./pages/Index";

// Lazy loaded routes
const EventDetail = lazy(() => import("./pages/EventDetail"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const CheckoutSuccess = lazy(() => import("./pages/CheckoutSuccess"));
const NotFound = lazy(() => import("./pages/NotFound"));
const GatekeeperPage = lazy(() => import("./pages/GatekeeperPage"));
const OrderStatusPage = lazy(() => import("./pages/OrderStatusPage"));
const MerchantLoginPage = lazy(() => import("./pages/MerchantLoginPage"));
const MerchantRegisterPage = lazy(() => import("./pages/MerchantRegisterPage"));
const MerchantStatusPage = lazy(() => import("./pages/MerchantStatusPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const CareerPage = lazy(() => import("./pages/CareerPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const GuidePage = lazy(() => import("./pages/GuidePage"));
const DashboardLayout = lazy(() => import("./pages/dashboard/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/dashboard/DashboardHome"));
const EventsList = lazy(() => import("./pages/dashboard/EventsList"));
const CreateEvent = lazy(() => import("./pages/dashboard/CreateEvent"));
const EditEvent = lazy(() => import("./pages/dashboard/EditEvent"));
const Analytics = lazy(() => import("./pages/dashboard/Analytics"));
const ScannerPage = lazy(() => import("./pages/dashboard/ScannerPage"));
const AttendeeList = lazy(() => import("./pages/dashboard/AttendeeList"));
const AdminManageRoles = lazy(() => import("./pages/dashboard/AdminManageRoles"));
const GateKeeperManagement = lazy(() => import("./pages/dashboard/GateKeeperManagement"));
const OrdersList = lazy(() => import("./pages/dashboard/OrdersList"));
const FeeApproval = lazy(() => import("./pages/dashboard/FeeApproval"));
const MerchantApproval = lazy(() => import("./pages/dashboard/MerchantApproval"));
const ContactInbox = lazy(() => import("./pages/dashboard/ContactInbox"));
const MerchantStatusDashboard = lazy(() => import("./pages/dashboard/MerchantStatusDashboard"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-7 h-7 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense fallback={<PageLoader />} key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Index />} />
          <Route path="/event/:slug" element={<EventDetail />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/gatekeeper" element={<ProtectedRoute><GatekeeperPage /></ProtectedRoute>} />
          <Route path="/order/status" element={<OrderStatusPage />} />
          <Route path="/merchant/login" element={<MerchantLoginPage />} />
          <Route path="/merchant/register" element={<MerchantRegisterPage />} />
          <Route path="/merchant/status" element={<MerchantStatusPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/checkout/success" element={<ProtectedRoute><CheckoutSuccess /></ProtectedRoute>} />
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={["merchant", "superadmin"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardHome />} />
            <Route path="merchant-status" element={<MerchantStatusDashboard />} />
            <Route path="events" element={<EventsList />} />
            <Route path="events/create" element={<CreateEvent />} />
            <Route path="events/edit/:id" element={<EditEvent />} />
            <Route path="scanner" element={<ScannerPage />} />
            <Route path="events/:id/attendees" element={<AttendeeList />} />
            <Route path="events/:id/orders" element={<OrdersList />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="gate-keepers" element={<GateKeeperManagement />} />
            <Route path="admin/roles" element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <AdminManageRoles />
              </ProtectedRoute>
            } />
            <Route path="admin/fee-approval" element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <FeeApproval />
              </ProtectedRoute>
            } />
            <Route path="admin/merchants" element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <MerchantApproval />
              </ProtectedRoute>
            } />
            <Route path="admin/inbox" element={
              <ProtectedRoute allowedRoles={["superadmin"]}>
                <ContactInbox />
              </ProtectedRoute>
            } />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AnimatedRoutes />
              <MobileBottomNav />
              <SitiketChat />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
