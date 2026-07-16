import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LiveChat } from "@/components/LiveChat";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import MenuPage from "./pages/MenuPage";
import MenuItemDetailPage from "./pages/MenuItemDetailPage";
import PricingPage from "./pages/PricingPage";
import MembershipPage from "./pages/MembershipPage";
import LocationsPage from "./pages/LocationsPage";
import AboutPage from "./pages/AboutPage";
import QuizPage from "./pages/QuizPage";
import DashboardPage from "./pages/DashboardPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import OrdersPage from "./pages/OrdersPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import ScheduleMealsPage from "./pages/ScheduleMealsPage";
import PauseSubscriptionPage from "./pages/PauseSubscriptionPage";
import ReferralsPage from "./pages/ReferralsPage";
import ProfilePage from "./pages/ProfilePage";
import OnboardingPage from "./pages/OnboardingPage";
import BetaEaterPage from "./pages/BetaEaterPage";
import BetaDashboardPage from "./pages/beta/BetaDashboardPage";
import BetaStatusPage from "./pages/beta/BetaStatusPage";
import BetaFeedbackPage from "./pages/beta/BetaFeedbackPage";
import BetaFeedbackHistoryPage from "./pages/beta/BetaFeedbackHistoryPage";
import BetaPreviewsPage from "./pages/beta/BetaPreviewsPage";
import BetaRewardsPage from "./pages/beta/BetaRewardsPage";
import PartnerProgramPage from "./pages/PartnerProgramPage";
import PartnerDashboardPage from "./pages/partner/PartnerDashboardPage";
import ExperiencePage from "./pages/ExperiencePage";
import TourPage from "./pages/TourPage";
import FounderStoryPage from "./pages/FounderStoryPage";
import ContactPage from "./pages/ContactPage";
import HelpCenterPage from "./pages/HelpCenterPage";
import FeedbackPage from "./pages/FeedbackPage";
import CareersPage from "./pages/CareersPage";
import FAQPage from "./pages/FAQPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import RefundPolicyPage from "./pages/RefundPolicyPage";
import FSSAIPage from "./pages/FSSAIPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminMenuPage from "./pages/admin/AdminMenuPage";
import AdminCustomersPage from "./pages/admin/AdminCustomersPage";
import AdminSubscriptionsPage from "./pages/admin/AdminSubscriptionsPage";
import AdminStationsPage from "./pages/admin/AdminStationsPage";
import AdminPartnersPage from "./pages/admin/AdminPartnersPage";
import AdminInventoryPage from "./pages/admin/AdminInventoryPage";
import AdminNotificationsPage from "./pages/admin/AdminNotificationsPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import AdminMembershipsPage from "./pages/admin/AdminMembershipsPage";
import AdminChaptersPage from "./pages/admin/AdminChaptersPage";
import AdminProfilePage from "./pages/AdminProfilePage";
import ChaptersPage from "./pages/ChaptersPage";
import ChapterDetailPage from "./pages/ChapterDetailPage";
import ShopPage from "./pages/ShopPage";
import DeliveryDashboardPage from "./pages/delivery/DeliveryDashboardPage";
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const Auth = ({ children }: { children: React.ReactNode }) => <ProtectedRoute>{children}</ProtectedRoute>;
const Admin = ({ children }: { children: React.ReactNode }) => <ProtectedRoute requireRole="admin">{children}</ProtectedRoute>;
const Partner = ({ children }: { children: React.ReactNode }) => <ProtectedRoute requireRole="partner">{children}</ProtectedRoute>;
const Delivery = ({ children }: { children: React.ReactNode }) => <ProtectedRoute requireRole="delivery">{children}</ProtectedRoute>;
const Beta = ({ children }: { children: React.ReactNode }) => <ProtectedRoute requireRole="beta">{children}</ProtectedRoute>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/menu/:persona" element={<MenuPage />} />
            <Route path="/menu/item/:id" element={<MenuItemDetailPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/tour" element={<TourPage />} />
            <Route path="/founder-story" element={<FounderStoryPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/chapters" element={<ChaptersPage />} />
            <Route path="/chapters/:id" element={<ChapterDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/help" element={<HelpCenterPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/license" element={<FSSAIPage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/onboarding" element={<Auth><OnboardingPage /></Auth>} />

            {/* Beta Eater (public application, gated dashboards) */}
            <Route path="/beta/apply" element={<BetaEaterPage />} />
            <Route path="/beta/status" element={<Auth><BetaStatusPage /></Auth>} />
            <Route path="/beta/dashboard" element={<Beta><BetaDashboardPage /></Beta>} />
            <Route path="/beta/feedback/new" element={<Beta><BetaFeedbackPage /></Beta>} />
            <Route path="/beta/feedback/:id" element={<Beta><BetaFeedbackPage /></Beta>} />
            <Route path="/beta/feedback/history" element={<Beta><BetaFeedbackHistoryPage /></Beta>} />
            <Route path="/beta/previews" element={<Beta><BetaPreviewsPage /></Beta>} />
            <Route path="/beta/rewards" element={<Beta><BetaRewardsPage /></Beta>} />

            {/* Partner */}
            <Route path="/partner" element={<PartnerProgramPage />} />
            <Route path="/partner/dashboard" element={<Partner><PartnerDashboardPage /></Partner>} />

            {/* Delivery Partner */}
            <Route path="/delivery/dashboard" element={<Delivery><DeliveryDashboardPage /></Delivery>} />

            {/* User */}
            <Route path="/dashboard" element={<Auth><DashboardPage /></Auth>} />
            <Route path="/profile" element={<Auth><ProfilePage /></Auth>} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<Auth><CheckoutPage /></Auth>} />
            <Route path="/order/confirmation/:id" element={<Auth><OrderConfirmationPage /></Auth>} />
            <Route path="/orders" element={<Auth><OrdersPage /></Auth>} />
            <Route path="/subscriptions" element={<Auth><SubscriptionsPage /></Auth>} />
            <Route path="/subscription/schedule" element={<Auth><ScheduleMealsPage /></Auth>} />
            <Route path="/subscription/pause" element={<Auth><PauseSubscriptionPage /></Auth>} />
            <Route path="/referrals" element={<Auth><ReferralsPage /></Auth>} />

            {/* Admin */}
            <Route path="/admin" element={<Admin><AdminDashboard /></Admin>} />
            <Route path="/admin/orders" element={<Admin><AdminOrdersPage /></Admin>} />
            <Route path="/admin/menu" element={<Admin><AdminMenuPage /></Admin>} />
            <Route path="/admin/customers" element={<Admin><AdminCustomersPage /></Admin>} />
            <Route path="/admin/subscriptions" element={<Admin><AdminSubscriptionsPage /></Admin>} />
            <Route path="/admin/stations" element={<Admin><AdminStationsPage /></Admin>} />
            <Route path="/admin/partners" element={<Admin><AdminPartnersPage /></Admin>} />
            <Route path="/admin/inventory" element={<Admin><AdminInventoryPage /></Admin>} />
            <Route path="/admin/notifications" element={<Admin><AdminNotificationsPage /></Admin>} />
            <Route path="/admin/memberships" element={<Admin><AdminMembershipsPage /></Admin>} />
            <Route path="/admin/chapters" element={<Admin><AdminChaptersPage /></Admin>} />
            <Route path="/admin/analytics" element={<Admin><AdminAnalyticsPage /></Admin>} />
            <Route path="/admin/analytics/:tab" element={<Admin><AdminAnalyticsPage /></Admin>} />
            <Route path="/admin/settings" element={<Admin><AdminSettingsPage /></Admin>} />
            <Route path="/admin/settings/:tab" element={<Admin><AdminSettingsPage /></Admin>} />
            <Route path="/admin/profile" element={<Admin><AdminProfilePage /></Admin>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
          <LiveChat />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
