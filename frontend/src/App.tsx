import { Routes, Route, Navigate } from 'react-router-dom';
import { useTheme } from './hooks/use-theme';
import { useAuth } from './hooks/use-auth';
import LandingLayout from './layouts/landing-layout';
import DashboardLayout from './layouts/dashboard-layout';
import HomePage from './pages/landing/home';
import SearchPage from './pages/landing/search';
import FeaturesPage from './pages/landing/features';
import PricingPage from './pages/landing/pricing';
import FaqPage from './pages/landing/faq';
import BlogPage from './pages/landing/blog';
import ContactPage from './pages/landing/contact';
import LoginPage from './pages/auth/login';
import RegisterPage from './pages/auth/register';
import ForgotPasswordPage from './pages/auth/forgot-password';
import ResetPasswordPage from './pages/auth/reset-password';
import DashboardPage from './pages/dashboard/index';
import PropertiesPage from './pages/dashboard/properties';
import PropertyDetailPage from './pages/dashboard/properties/detail';
import RoomsPage from './pages/dashboard/rooms';
import RoomDetailPage from './pages/dashboard/rooms/detail';
import ResidentsPage from './pages/dashboard/residents';
import BookingsPage from './pages/dashboard/bookings';
import ContractsPage from './pages/dashboard/contracts';
import InvoicesPage from './pages/dashboard/invoices';
import PaymentsPage from './pages/dashboard/payments';
import ExpensesPage from './pages/dashboard/expenses';
import ReportsPage from './pages/dashboard/reports';
import SettingsPage from './pages/dashboard/settings';
import SubscriptionPage from './pages/dashboard/subscription';
import NotificationsPage from './pages/dashboard/notifications';

function App() {
  useTheme();
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Landing Pages */}
      <Route element={<LandingLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Auth Pages */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Dashboard */}
      <Route path="/dashboard" element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" />}>
        <Route index element={<DashboardPage />} />
        <Route path="properties" element={<PropertiesPage />} />
        <Route path="properties/new" element={<PropertiesPage />} />
        <Route path="properties/:id" element={<PropertyDetailPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="rooms/new" element={<RoomsPage />} />
        <Route path="rooms/:id" element={<RoomDetailPage />} />
        <Route path="residents" element={<ResidentsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="contracts" element={<ContractsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
