import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ClientLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
        <strong>GeoAssist – Espace Client</strong>
        <span>
          {user.nom} <button onClick={logout}>Se déconnecter</button>
        </span>
      </header>
      <main style={{ padding: '1rem' }}>
        <Outlet />
      </main>
    </>
  );
}