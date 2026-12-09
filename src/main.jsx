import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './auth-context.jsx';
import { supabaseConfigured } from './supabase.js';
import HomePage from './pages/HomePage.jsx';
import DiscoverPage from './pages/DiscoverPage.jsx';
import StartupsPage from './pages/StartupsPage.jsx';
import CategoryLandingPage from './pages/CategoryLandingPage.jsx';
import { categoryPageConfigs } from './data/categoryPages.js';
import { FounderProfilePage, FoundersPage } from './pages/FoundersPage.jsx';
import StartupProfilePage from './pages/StartupProfilePage.jsx';
import { InvestorProfilePage, InvestorsPage } from './pages/InvestorsPage.jsx';
import FundingPage from './pages/FundingPage.jsx';
import OpportunitiesPage from './pages/OpportunitiesPage.jsx';
import { ExpertProfilePage, ExpertsPage } from './pages/ExpertsPage.jsx';
import ResourcesPage from './pages/ResourcesPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import { InsightDetailPage, InsightsPage } from './pages/InsightsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import { PrivacyPage, TermsPage } from './pages/LegalPage.jsx';
import AuthPage from './pages/AuthPages.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import './styles/studlyf.css';

const WorkspaceRoute = lazy(() => import('./workspace.jsx'));

const routeTitles = {
  '/': ['STUDLYF — Startup, Business & Investment Ecosystem Platform', 'Everything you need to discover, build, connect and grow.'],
  '/discover': ['Discover — STUDLYF', 'Discover startups, investors, funding, opportunities, and technologies.'],
  '/startups': ['Startups Directory — STUDLYF', 'Explore Indian and global startups, founders, products, and business models.'],
  '/founders': ['Founders Directory — STUDLYF', 'Meet the founders and co-founders building category-defining ventures.'],
  '/investors': ['Investors Directory — STUDLYF', 'Explore venture capital firms, angel investors, and seed funds.'],
  '/funding': ['Funding & Grants Center — STUDLYF', 'Discover angel funding, seed capital, government grants, and accelerators.'],
  '/opportunities': ['Opportunities — STUDLYF', 'Find startup internships, jobs, incubators, and competitions.'],
  '/resources': ['Learning & Knowledge Center — STUDLYF', 'Company case studies, open-source histories, and startup playbooks.'],
  '/community': ['Community, Products & Services — STUDLYF', 'Discover product launches, co-founders, business services, and discussions.'],
  '/experts': ['Experts & Mentors — STUDLYF', 'Connect with experienced startup mentors and advisors.'],
  '/mentors': ['Mentors — STUDLYF', 'Connect with startup mentors and industry specialists.'],
  '/insights': ['Insights & Research — STUDLYF', 'Editorial analysis and verified startup ecosystem data.'],
  '/about': ['About STUDLYF', 'Learn about STUDLYF’s mission, ecosystem model, and verification standards.'],
  '/privacy': ['Privacy Policy — STUDLYF', 'Draft privacy policy for STUDLYF.'],
  '/terms': ['Terms & Conditions — STUDLYF', 'Draft terms and conditions for STUDLYF.'],
  '/login': ['Sign In — STUDLYF', 'Sign in to your STUDLYF workspace.'],
  '/signup': ['Get Started — STUDLYF', 'Create your STUDLYF account across the startup ecosystem.'],
  '/dashboard': ['Workspace — STUDLYF', 'Manage your startup profile, saved items, fundraising, and resources.'],
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
    const meta = routeTitles[pathname];
    if (meta) {
      document.title = meta[0];
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', meta[1]);
    }
  }, [pathname, hash]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/startups" element={<StartupsPage />} />
        <Route path="/startups/:slug" element={<StartupProfilePage />} />
        {Object.keys(categoryPageConfigs).map((catPath) => (
          <Route key={catPath} path={catPath} element={<CategoryLandingPage routePath={catPath} />} />
        ))}
        <Route path="/founders" element={<FoundersPage />} />
        <Route path="/founders/:slug" element={<FounderProfilePage />} />
        <Route path="/investors" element={<InvestorsPage />} />
        <Route path="/investors/:slug" element={<InvestorProfilePage />} />
        <Route path="/funding" element={<FundingPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/experts" element={<ExpertsPage />} />
        <Route path="/experts/:slug" element={<ExpertProfilePage />} />
        <Route path="/mentors" element={<ExpertsPage />} />
        <Route path="/mentors/:slug" element={<ExpertProfilePage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/insights/:slug" element={<InsightDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/forgot-password" element={<AuthPage mode="forgot-password" />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/app/founder/*"
          element={
            supabaseConfigured ? (
              <Suspense fallback={<div style={{ padding: 48, textAlign: 'center' }}>Loading workspace…</div>}>
                <WorkspaceRoute type="founder" />
              </Suspense>
            ) : (
              <DashboardPage initialRole="founder" />
            )
          }
        />
        <Route
          path="/app/investor/*"
          element={
            supabaseConfigured ? (
              <Suspense fallback={<div style={{ padding: 48, textAlign: 'center' }}>Loading workspace…</div>}>
                <WorkspaceRoute type="investor" />
              </Suspense>
            ) : (
              <DashboardPage initialRole="investor" />
            )
          }
        />
        <Route path="/app/*" element={<DashboardPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
