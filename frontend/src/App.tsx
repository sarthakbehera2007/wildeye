import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Public components
import { PublicNavbar } from './components/public/PublicNavbar';
import { PublicFooter } from './components/public/PublicFooter';

// Dashboard layout components
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { NotificationModal } from './components/layout/NotificationModal';

// Public pages
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ContactPage } from './pages/ContactPage';
import { ResearchPage } from './pages/ResearchPage';
import { ChallengeDetailPage } from './pages/challenges/ChallengeDetailPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';

// Dashboard pages
import { OverviewPage } from './pages/OverviewPage';
import { LiveMissionPage } from './pages/LiveMissionPage';
import { DroneFleetPage } from './pages/DroneFleetPage';
import { WildlifeDetectionPage } from './pages/WildlifeDetectionPage';
import { RiskMapPage } from './pages/RiskMapPage';
import { AlertsPage } from './pages/AlertsPage';
import { AntiPoachingPage } from './pages/AntiPoachingPage';
import { VeterinaryPage } from './pages/VeterinaryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

import { wsService } from './services/websocket';
import { api } from './services/api';
import { Incident } from './types';

/** Public layout: PublicNavbar + content + PublicFooter */
const PublicLayout: React.FC = () => (
  <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] flex flex-col font-sans">
    <PublicNavbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <PublicFooter />
  </div>
);

/** Landing layout: same as public but no footer (landing has its own footer inline) */
const LandingLayout: React.FC = () => (
  <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] flex flex-col font-sans">
    <PublicNavbar />
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);

/** Auth layout: minimal layout for login/register (no footer, just navbar) */
const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] flex flex-col font-sans">
    <Outlet />
  </div>
);

/** Dashboard layout: dark aerospace with sidebar */
const DashboardLayout: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    wsService.connect();
    api.getIncidents().then((data) => setIncidents(data)).catch(() => {});

    const unsub = wsService.on('incident.created', () => {
      api.getIncidents().then((data) => setIncidents(data));
    });

    return () => unsub();
  }, []);

  const unreadCount = incidents.filter((i) => i.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#06130F] text-[#F2F7F3] flex flex-col font-sans selection:bg-[#00D6A2] selection:text-[#06130F]">
      <Navbar
        unreadCount={unreadCount}
        onOpenNotifications={() => setIsNotifOpen(true)}
      />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar alertCount={unreadCount} detectionCount={5} />
        <main className="flex-1 overflow-y-auto bg-[#06130F]">
          <Outlet />
        </main>
      </div>
      <NotificationModal
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        incidents={incidents}
        onAcknowledgeIncident={(id) => {
          api.acknowledgeIncident(id).then(() => {
            api.getIncidents().then((data) => setIncidents(data));
          });
        }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Landing page with its own inline footer */}
          <Route element={<LandingLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          {/* Public pages with shared footer */}
          <Route element={<PublicLayout />}>
            <Route path="/about" element={<AboutPage />} />
            <Route path="/technology" element={<TechnologyPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Wildlife Challenge Detail Pages */}
            <Route path="/challenges/:slug" element={<ChallengeDetailPage />} />
            <Route path="/challenges/human-elephant-conflict" element={<ChallengeDetailPage slugOverride="human-elephant-conflict" />} />
            <Route path="/challenges/railway-collisions" element={<ChallengeDetailPage slugOverride="railway-collisions" />} />
            <Route path="/challenges/habitat-fragmentation" element={<ChallengeDetailPage slugOverride="habitat-fragmentation" />} />
            <Route path="/challenges/poaching-illegal-trade" element={<ChallengeDetailPage slugOverride="poaching-illegal-trade" />} />
            <Route path="/challenges/veterinary-response" element={<ChallengeDetailPage slugOverride="veterinary-response" />} />
            <Route path="/challenges/information-gaps" element={<ChallengeDetailPage slugOverride="information-gaps" />} />
          </Route>

          {/* Auth pages - minimal layout */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected dashboard routes */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/app" element={<OverviewPage />} />
            <Route path="/app/live-mission" element={<LiveMissionPage />} />
            <Route path="/app/fleet" element={<DroneFleetPage />} />
            <Route path="/app/detections" element={<WildlifeDetectionPage />} />
            <Route path="/app/risk-map" element={<RiskMapPage />} />
            <Route path="/app/incidents" element={<AlertsPage />} />
            <Route path="/app/anti-poaching" element={<AntiPoachingPage />} />
            <Route path="/app/veterinary" element={<VeterinaryPage />} />
            <Route path="/app/analytics" element={<AnalyticsPage />} />
            <Route path="/app/history" element={<HistoryPage />} />
            <Route path="/app/settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
