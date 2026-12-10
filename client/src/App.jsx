import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AuthModal from './components/layout/AuthModal.jsx';
import Navbar from './components/layout/Navbar.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MatchesPage from './pages/MatchesPage.jsx';
import MyCasesPage from './pages/MyCasesPage.jsx';
import RecoveredPage from './pages/RecoveredPage.jsx';
import ReportItemPage from './pages/ReportItemPage.jsx';

export function AppShell() {
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar onOpenAuthModal={() => setAuthModalOpen(true)} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route
            path="/report"
            element={<ReportItemPage onRequireAuth={() => setAuthModalOpen(true)} />}
          />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/cases" element={<MyCasesPage />} />
          <Route path="/recovered" element={<RecoveredPage />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        FindIt AI — The Lost &amp; Found Detective • Built for PromptWars with React, Tailwind,
        Firebase, Gemini API &amp; Cloud Run
      </footer>
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppShell />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
