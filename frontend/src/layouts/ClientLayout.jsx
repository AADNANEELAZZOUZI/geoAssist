import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ClientLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
        <strong>GeoAssist – Espace Client</strong>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <NavLink to="/client" end>Accueil</NavLink>
          <NavLink to="/client/sites">Mes sites</NavLink>
          <NavLink to="/client/interventions/nouvelle">Signaler une panne</NavLink>
        </nav>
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