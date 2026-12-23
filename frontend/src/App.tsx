import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Institutions from './pages/Institutions';
import Programs from './pages/Programs';
import Faculty from './pages/Faculty';
import PRCGraduates from './pages/PRCGraduates';
import Reports from './pages/Reports';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/institutions" element={<Institutions />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/faculty" element={<Faculty />} />
            <Route path="/prc-graduates" element={<PRCGraduates />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </AppLayout>
      </Router>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
