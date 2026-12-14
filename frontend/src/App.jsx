
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import ClientLayout from './layouts/ClientLayout';
import TechnicienLayout from './layouts/TechnicienLayout';
import ClientHome from './pages/client/ClientHome';
import TechnicienHome from './pages/technicien/TechnicienHome';
import SitesPage from './pages/client/SitesPage';
import MapTestPage from './pages/client/MapTestPage';
import InterventionCreatePage from './pages/client/InterventionCreatePage';
import SiteCreatePage from './pages/client/SiteCreatePage';
import PositionPage from './pages/technicien/PositionPage';
import SearchPage from './pages/technicien/SearchPage';
import MissionsPage from './pages/technicien/MissionsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/client"
        element={
          <ProtectedRoute role="client">
            <ClientLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="interventions/nouvelle"
          element={<InterventionCreatePage />}
        />

        <Route
          path="sites/nouveau"
          element={<SiteCreatePage />}
        />

        <Route path="map-test" element={<MapTestPage />} />
        <Route index element={<ClientHome />} />
        <Route path="sites" element={<SitesPage />} />
      </Route>

      <Route
        path="/technicien"
        element={
          <ProtectedRoute role="technicien">
            <TechnicienLayout />
          </ProtectedRoute>
        }
      >
        <Route path="missions" element={<MissionsPage />} />
        <Route path="recherche" element={<SearchPage />} />
        <Route path="position" element={<PositionPage />} />
        <Route index element={<TechnicienHome />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
