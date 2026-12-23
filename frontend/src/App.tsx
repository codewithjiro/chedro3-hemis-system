import { lazy, Suspense } from 'react';
import Access from './pages/Access';

import { useSession } from './auth/session';
import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import AppLayout from './components/layout/AppLayout';
import { useAppTheme } from './hooks/useAppTheme';

const Accounts = lazy(() => import('./pages/Accounts'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Upload = lazy(() => import('./pages/Upload'));
const Institutions = lazy(() => import('./pages/Institutions'));
const Programs = lazy(() => import('./pages/Programs'));
const Faculty = lazy(() => import('./pages/Faculty'));
const PRCGraduates = lazy(() => import('./pages/PRCGraduates'));
const Reports = lazy(() => import('./pages/Reports'));
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;

function AppContent() {
  const session = useSession();
  const { theme, toggleTheme } = useAppTheme(Boolean(session.data) && !session.isError);

  return (
    <Router>
      <SessionRoutes session={session} theme={theme} onToggleTheme={toggleTheme} />
      <Toaster position="top-right" theme={theme} richColors />
    </Router>
  );
}

interface SessionRoutesProps {
  session: ReturnType<typeof useSession>;
  theme: ReturnType<typeof useAppTheme>['theme'];
  onToggleTheme: () => void;
}

function SessionRoutes({ session, theme, onToggleTheme }: SessionRoutesProps) {
  const { data: user, isLoading, isError, refetch } = session;
  if (isLoading) return <p className="p-10">Loading HEMIS…</p>;
  if (isError)
    return (
      <button className="p-10" onClick={() => refetch()}>
        Cannot reach HEMIS. Retry
      </button>
    );
  if (!user)
    return (
      <Routes>
        <Route path="/login" element={<Access />} />
        <Route path="/register" element={<Access key="register" register />} />
        <Route path="*" element={<Navigate replace to="/login" />} />
      </Routes>
    );
  return (
    <AppLayout user={user} theme={theme} onToggleTheme={onToggleTheme}>
      <Suspense fallback={<p>Loading HEMIS…</p>}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/institutions" element={<Institutions />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/faculty" element={<Faculty />} />
          <Route path="/prc-graduates" element={<PRCGraduates />} />
          <Route path="/reports" element={<Reports />} />
          <Route
            path="/admin/users"
            element={user.role === 'Admin' ? <Accounts /> : <Navigate to="/" replace />}
          />
          <Route
            path="/profile"
            element={
              <section className="bg-surface p-8 rounded-xl">
                <h1 className="font-bold text-xl mb-3">My profile</h1>
                <p>
                  {user.name} · {user.role}
                </p>
                <p>{user.email}</p>
              </section>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppLayout>
  );
}
