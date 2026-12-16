import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { LoadingSpinner } from './components/Feedback';

const HeritageExplorerPage = lazy(() =>
  import('./pages/HeritageExplorerPage').then((m) => ({ default: m.HeritageExplorerPage }))
);
const HeritageDetailPage = lazy(() =>
  import('./pages/HeritageDetailPage').then((m) => ({ default: m.HeritageDetailPage }))
);
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const EventDetailPage = lazy(() =>
  import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage }))
);
const ArchivesPage = lazy(() =>
  import('./pages/ArchivesPage').then((m) => ({ default: m.ArchivesPage }))
);
const KnowledgeHubPage = lazy(() =>
  import('./pages/KnowledgeHubPage').then((m) => ({ default: m.KnowledgeHubPage }))
);
const KnowledgeDetailPage = lazy(() =>
  import('./pages/KnowledgeDetailPage').then((m) => ({ default: m.KnowledgeDetailPage }))
);
const HeritageMapPage = lazy(() =>
  import('./pages/HeritageMapPage').then((m) => ({ default: m.HeritageMapPage }))
);
const ContributePage = lazy(() =>
  import('./pages/ContributePage').then((m) => ({ default: m.ContributePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingSpinner label="Loading module..." />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/heritage" element={<HeritageExplorerPage />} />
              <Route path="/heritage/:slug" element={<HeritageDetailPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:slug" element={<EventDetailPage />} />
              <Route path="/archives" element={<ArchivesPage />} />
              <Route path="/knowledge" element={<KnowledgeHubPage />} />
              <Route path="/knowledge/:slug" element={<KnowledgeDetailPage />} />
              <Route path="/map" element={<HeritageMapPage />} />
              <Route path="/contribute" element={<ContributePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
