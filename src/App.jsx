import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";

import { AuthProvider } from "./context/AuthContext";
import { SiteDataProvider } from "./context/SiteDataContext";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { AdminLayout } from "./components/admin/AdminLayout";
import { WithPermission } from "./components/admin/WithPermission";
import { ScrollToTop } from "./components/ScrollToTop";
import { VisitorTracker } from "./components/VisitorTracker";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { WhatsAppButton } from "./components/WhatsAppButton";
import { Chatbot } from "./components/Chatbot";
import { BookingPopup } from "./components/BookingPopup";

// Public pages
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { ServicesPage } from "./pages/ServicesPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { PortfolioDetailPage } from "./pages/PortfolioDetailPage";
import { PricingPage } from "./pages/PricingPage";
import { DownloadsPage } from "./pages/DownloadsPage";
import { OnlineClassesPage } from "./pages/OnlineClassesPage";
const BlogPage = lazy(() =>
  import("./pages/BlogPage").then((m) => ({ default: m.BlogPage })),
);
const BlogPostPage = lazy(() =>
  import("./pages/BlogPostPage").then((m) => ({ default: m.BlogPostPage })),
);
const BlogAdminPage = lazy(() =>
  import("./pages/admin/BlogAdminPage").then((m) => ({ default: m.BlogAdminPage })),
);
import { ContactPage } from "./pages/ContactPage";
import { FaqsPage } from "./pages/FaqsPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { LeaveReviewPage } from "./pages/LeaveReviewPage";

// Admin pages
const LoginPage = lazy(() => import("./pages/admin/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("./pages/admin/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const VisitorsPage = lazy(() => import("./pages/admin/VisitorsPage").then((m) => ({ default: m.VisitorsPage })));
const MessagesPage = lazy(() => import("./pages/admin/MessagesPage").then((m) => ({ default: m.MessagesPage })));
const MailboxPage = lazy(() => import("./pages/admin/MailboxPage").then((m) => ({ default: m.MailboxPage })));
const TestimonialsAdminPage = lazy(() => import("./pages/admin/TestimonialsAdminPage").then((m) => ({ default: m.TestimonialsAdminPage })));
const ReviewsAdminPage = lazy(() => import("./pages/admin/ReviewsAdminPage").then((m) => ({ default: m.ReviewsAdminPage })));
const PortfolioAdminPage = lazy(() => import("./pages/admin/PortfolioAdminPage").then((m) => ({ default: m.PortfolioAdminPage })));
const ServicesAdminPage = lazy(() => import("./pages/admin/ServicesAdminPage").then((m) => ({ default: m.ServicesAdminPage })));
const AboutAdminPage = lazy(() => import("./pages/admin/AboutAdminPage").then((m) => ({ default: m.AboutAdminPage })));
const OnlineClassesAdminPage = lazy(() => import("./pages/admin/OnlineClassesAdminPage").then((m) => ({ default: m.OnlineClassesAdminPage })));
const DownloadsAdminPage = lazy(() => import("./pages/admin/DownloadsAdminPage").then((m) => ({ default: m.DownloadsAdminPage })));
const ChatbotAdminPage = lazy(() => import("./pages/admin/ChatbotAdminPage").then((m) => ({ default: m.ChatbotAdminPage })));
const BookingPopupAdminPage = lazy(() => import("./pages/admin/BookingPopupAdminPage").then((m) => ({ default: m.BookingPopupAdminPage })));
const StatsAdminPage = lazy(() => import("./pages/admin/StatsAdminPage").then((m) => ({ default: m.StatsAdminPage })));
const PricingAdminPage = lazy(() => import("./pages/admin/PricingAdminPage").then((m) => ({ default: m.PricingAdminPage })));
const EmailSettingsPage = lazy(() => import("./pages/admin/EmailSettingsPage").then((m) => ({ default: m.EmailSettingsPage })));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const TeamPage = lazy(() => import("./pages/admin/TeamPage").then((m) => ({ default: m.TeamPage })));

// ── Layout wrappers ────────────────────────────────────────────
const PublicLayout = ({ children }) => (
  <>
    <Navbar />
    {children}
    <WhatsAppButton />
    <Chatbot />
    <BookingPopup />
    <Footer />
  </>
);

// Wraps admin pages: requires login + checks permission
const AdminPage = ({ permission, children }) => (
  <ProtectedRoute>
    <AdminLayout>
      <WithPermission permission={permission}>{children}</WithPermission>
    </AdminLayout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <AuthProvider>
      <SiteDataProvider>
        <Router>
          <ScrollToTop />
          <VisitorTracker />
          <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
          <Routes>
            {/* ── Public pages ── */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/services"
              element={
                <PublicLayout>
                  <ServicesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/portfolio"
              element={
                <PublicLayout>
                  <PortfolioPage />
                </PublicLayout>
              }
            />
            <Route
              path="/portfolio/:id"
              element={
                <PublicLayout>
                  <PortfolioDetailPage />
                </PublicLayout>
              }
            />
            <Route
              path="/pricing"
              element={
                <PublicLayout>
                  <PricingPage />
                </PublicLayout>
              }
            />
            <Route
              path="/downloads"
              element={
                <PublicLayout>
                  <DownloadsPage />
                </PublicLayout>
              }
            />
            <Route
              path="/blog"
              element={
                <PublicLayout>
                  <BlogPage />
                </PublicLayout>
              }
            />
            <Route
              path="/blog/:slug"
              element={
                <PublicLayout>
                  <BlogPostPage />
                </PublicLayout>
              }
            />
            <Route
              path="/online-classes"
              element={
                <PublicLayout>
                  <OnlineClassesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />
            {/* NEW 2026-12-09 — /faqs route was missing: FaqsPage.jsx existed
                and sitemap.xml listed /faqs, but no route rendered it, so
                /faqs fell through to the 404 page. */}
            <Route
              path="/faqs"
              element={
                <PublicLayout>
                  <FaqsPage />
                </PublicLayout>
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <PublicLayout>
                  <PrivacyPolicyPage />
                </PublicLayout>
              }
            />
            <Route path="/leave-review" element={<LeaveReviewPage />} />

            {/* ── Admin pages — each has its permission key ── */}
            <Route path="/admin/login" element={<LoginPage />} />
            <Route
              path="/admin"
              element={
                <AdminPage permission="dashboard">
                  {" "}
                  <DashboardPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/visitors"
              element={
                <AdminPage permission="dashboard">
                  <VisitorsPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/messages"
              element={
                <AdminPage permission="messages">
                  {" "}
                  <MessagesPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/mailbox"
              element={
                <AdminPage permission="mailbox">
                  {" "}
                  <MailboxPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/reviews"
              element={
                <AdminPage permission="reviews">
                  {" "}
                  <ReviewsAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/testimonials"
              element={
                <AdminPage permission="testimonials">
                  {" "}
                  <TestimonialsAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/portfolio"
              element={
                <AdminPage permission="portfolio">
                  {" "}
                  <PortfolioAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/services"
              element={
                <AdminPage permission="services">
                  {" "}
                  <ServicesAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/about"
              element={
                <AdminPage permission="about">
                  {" "}
                  <AboutAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/online-classes"
              element={
                <AdminPage permission="about">
                  <OnlineClassesAdminPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/downloads"
              element={
                <AdminPage permission="about">
                  <DownloadsAdminPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/blog"
              element={
                <AdminPage permission="about">
                  <BlogAdminPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/chatbot"
              element={
                <AdminPage permission="about">
                  <ChatbotAdminPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/booking-popup"
              element={
                <AdminPage permission="about">
                  <BookingPopupAdminPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/stats"
              element={
                <AdminPage permission="stats">
                  {" "}
                  <StatsAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/pricing"
              element={
                <AdminPage permission="pricing">
                  {" "}
                  <PricingAdminPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/email-settings"
              element={
                <AdminPage permission="email_settings">
                  {" "}
                  <EmailSettingsPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <AdminPage permission="settings">
                  {" "}
                  <SettingsPage />{" "}
                </AdminPage>
              }
            />
            <Route
              path="/admin/team"
              element={
                <AdminPage permission="team">
                  {" "}
                  <TeamPage />{" "}
                </AdminPage>
              }
            />

            {/* ── Redirects for moved old URLs (Soft 404 fix, 2026-12-09) ──
                These run before the catch-all below. The matching 301s are
                also in vercel.json so Google sees them at HTTP level. */}
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/about/faqs" element={<Navigate to="/faqs" replace />} />
            <Route
              path="/services/seo-optimization"
              element={<Navigate to="/services" replace />}
            />

            {/* ── 404 ── */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
          </Suspense>
        </Router>
      </SiteDataProvider>
    </AuthProvider>
  );
}
