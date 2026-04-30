/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import DailyLog from './pages/DailyLog';
import DiaryArchive from './pages/DiaryArchive';
import PeopleCRM from './pages/PeopleCRM';
import Tasks from './pages/Tasks';
import LearningMemory from './pages/LearningMemory';
import WeeklyInsights from './pages/WeeklyInsights';
import Settings from './pages/Settings';
import Login from './pages/Login';

function AuthLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!user && import.meta.env.PROD) return <Navigate to="/login" replace />; // Enforce auth in production, loose in dev if unconfigured

  return (
    <div className="flex h-screen w-full bg-[#FBFBFB] text-slate-900 font-sans border-t border-slate-200 overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-auto">
        <div className="w-full max-w-5xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/*" element={
            <AuthLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/daily-log" element={<DailyLog />} />
                <Route path="/diary" element={<DiaryArchive />} />
                <Route path="/people" element={<PeopleCRM />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/learning" element={<LearningMemory />} />
                <Route path="/weekly-insights" element={<WeeklyInsights />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </AuthLayout>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
