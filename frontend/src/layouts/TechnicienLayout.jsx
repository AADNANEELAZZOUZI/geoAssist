import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function TechnicienLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
        <strong>GeoAssist – Espace Technicien</strong>
        <nav style={{ display: 'flex', gap: '1rem' }}>
        <NavLink to="/technicien" end>Accueil</NavLink>
        <NavLink to="/technicien/position">Position et disponibilité</NavLink>
        <NavLink to="/technicien/recherche">Rechercher</NavLink>
        <NavLink to="/technicien/missions">Mes missions</NavLink>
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