import { useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { trackPageview, initClickTracking } from "@/lib/analytics";
const AdminAnalyticsPage = lazy(() => import("@/pages/AdminAnalyticsPage"));
import { ImageOverridesProvider } from "@/context/ImageOverridesContext";
import HomePage from "@/pages/HomePage";
import EnquiryGate from "@/components/EnquiryGate";
const BookingsPage = lazy(() => import("@/pages/BookingsPage"));
const BookingSuccessPage = lazy(() => import("@/pages/BookingSuccessPage"));
const AdminNewsletterPage = lazy(() => import("@/pages/AdminNewsletterPage"));
const AdminExpoGamePage = lazy(() => import("@/pages/AdminExpoGamePage"));
const PhotoboothPage = lazy(() => import("@/pages/PhotoboothPage"));
const PhotoboothSharePage = lazy(() => import("@/pages/PhotoboothSharePage"));
const AdminPhotoboothPage = lazy(() => import("@/pages/AdminPhotoboothPage"));
const AdminInvoicePage = lazy(() => import("@/pages/AdminInvoicePage"));
const AdminCustomPackagePage = lazy(() => import("@/pages/AdminCustomPackagePage"));
const AdminDashboardPage = lazy(() => import("@/pages/AdminDashboardPage"));
const AdminSitePhotosPage = lazy(() => import("@/pages/AdminSitePhotosPage"));
const AdminQuotationPage = lazy(() => import("@/pages/AdminQuotationPage"));
const AdminPosPage = lazy(() => import("@/pages/AdminPosPage"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const RefundPolicyPage = lazy(() => import("@/pages/RefundPolicyPage"));
const CookiePolicyPage = lazy(() => import("@/pages/CookiePolicyPage"));

function Tracker() {
  const { pathname } = useLocation();
  useEffect(() => { trackPageview(pathname); }, [pathname]);
  // Every page used to share the homepage canonical, so Google treated /bookings and the
  // policy pages as duplicates of "/". Point the canonical at the page's own address.
  useEffect(() => {
    try {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
      const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
      link.href = "https://montageevents.my" + path;
    } catch { /* ignore */ }
  }, [pathname]);
  useEffect(() => initClickTracking(), []);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ImageOverridesProvider>
      <Tracker />
      <EnquiryGate />
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/bookings/success" element={<BookingSuccessPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/site-photos" element={<AdminSitePhotosPage />} />
        <Route path="/admin/quotation" element={<AdminQuotationPage />} />
        <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
        <Route path="/admin/pos" element={<AdminPosPage />} />
        <Route path="/admin/newsletter" element={<AdminNewsletterPage />} />
        <Route path="/admin/expo" element={<AdminExpoGamePage />} />
        <Route path="/photobooth" element={<PhotoboothPage />} />
        <Route path="/photobooth/p/:token" element={<PhotoboothSharePage />} />
        <Route path="/admin/photobooth" element={<AdminPhotoboothPage />} />
        <Route path="/admin/invoice" element={<AdminInvoicePage />} />
        <Route path="/admin/custom-package" element={<AdminCustomPackagePage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/cookies" element={<CookiePolicyPage />} />
      </Routes>
      </Suspense>
      </ImageOverridesProvider>
    </BrowserRouter>
  );
}

export default App;
