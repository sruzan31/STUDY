import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './auth-context.jsx';
import { supabaseConfigured } from './supabase.js';
import HomePage from './pages/HomePage.jsx';
import DiscoverPage from './pages/DiscoverPage.jsx';
import StartupProfilePage from './pages/StartupProfilePage.jsx';
import { InvestorProfilePage, InvestorsPage } from './pages/InvestorsPage.jsx';
import OpportunitiesPage from './pages/OpportunitiesPage.jsx';
import { ExpertProfilePage, ExpertsPage } from './pages/ExpertsPage.jsx';
import { InsightDetailPage, InsightsPage } from './pages/InsightsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AuthPage from './pages/AuthPages.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import './styles/studlyf.css';

const WorkspaceRoute = lazy(() => import('./workspace.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/founders" element={<DiscoverPage />} />
        <Route path="/startups/:slug" element={<StartupProfilePage />} />
        <Route path="/investors" element={<InvestorsPage />} />
        <Route path="/investors/:slug" element={<InvestorProfilePage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/experts" element={<ExpertsPage />} />
        <Route path="/experts/:slug" element={<ExpertProfilePage />} />
        <Route path="/mentors" element={<ExpertsPage />} />
        <Route path="/mentors/:slug" element={<ExpertProfilePage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/insights/:slug" element={<InsightDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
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
