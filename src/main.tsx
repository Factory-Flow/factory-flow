import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";

import "./index.css";
import MarketingPage from "./MarketingPage.tsx";
import TermsPage from "./TermsPage.tsx";
import PrivacyPage from "./PrivacyPage.tsx";
import CookiesPage from "./CookiesPage.tsx";
import ComparePage from "./ComparePage.tsx";
import CompareToolPage from "./CompareToolPage.tsx";
import BlogPage from "./BlogPage.tsx";
import BlogPostPage from "./BlogPostPage.tsx";
import AboutPage from "./AboutPage.tsx";
import { initAnalytics, trackPageview } from "./analytics.ts";
import { SHOW_ABOUT, SHOW_BLOG, SHOW_COMPARISONS } from "./featureFlags.ts";

// Returning visitors who already accepted cookies get analytics straight away.
initAnalytics();

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      return;
    }

    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return null;
}

function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    trackPageview(location.pathname + location.search);
  }, [location.pathname, location.search]);

  return null;
}

const legalSectionRoutes = {
  terms: "/terms",
  privacy: "/privacy",
  cookies: "/cookies",
} as const;

type LegalSectionRouteKey = keyof typeof legalSectionRoutes;

function LegacyLegalRedirect() {
  const location = useLocation();
  const { sectionId } = useParams<{ sectionId?: string }>();

  const hashSectionId = location.hash?.slice(1) ?? "";
  const candidateSectionId = sectionId ?? hashSectionId;

  if (candidateSectionId && candidateSectionId in legalSectionRoutes) {
    const normalizedSectionId = candidateSectionId as LegalSectionRouteKey;
    return <Navigate to={legalSectionRoutes[normalizedSectionId]} replace />;
  }

  return <Navigate to={legalSectionRoutes.terms} replace />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <AnalyticsTracker />
      <Routes>
        <Route path="/" element={<MarketingPage />} />
        <Route path="/legal" element={<LegacyLegalRedirect />} />
        <Route path="/legal/:sectionId" element={<LegacyLegalRedirect />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        {/* Comparisons are behind a flag; when off, their URLs go home. */}
        <Route path="/compare" element={SHOW_COMPARISONS ? <ComparePage /> : <Navigate to="/" replace />} />
        <Route path="/compare/:slug" element={SHOW_COMPARISONS ? <CompareToolPage /> : <Navigate to="/" replace />} />
        <Route path="/about" element={SHOW_ABOUT ? <AboutPage /> : <Navigate to="/" replace />} />
        {/* Blog is behind a flag; when off, its URLs go home. */}
        <Route path="/blog" element={SHOW_BLOG ? <BlogPage /> : <Navigate to="/" replace />} />
        <Route path="/blog/category/:category" element={SHOW_BLOG ? <BlogPage /> : <Navigate to="/" replace />} />
        <Route path="/blog/:slug" element={SHOW_BLOG ? <BlogPostPage /> : <Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
