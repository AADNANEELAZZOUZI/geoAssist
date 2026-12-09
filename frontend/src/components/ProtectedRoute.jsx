import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const homePathByRole = {
  client: '/client',
  technicien: '/technicien',
};

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Chargement…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={homePathByRole[user.role]} replace />;
  }
  return children;
}