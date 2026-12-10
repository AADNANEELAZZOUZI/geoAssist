import { useEffect, useState } from 'react';
import { fetchSites } from '../../services/siteService';
import { fetchActiveSecteurs } from '../../services/secteurService';
import { Link, useLocation } from 'react-router-dom';
export default function SitesPage() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const successMessage = location.state?.message;

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [sitesData, secteursData] = await Promise.all([fetchSites(), fetchActiveSecteurs()]);
        if (cancelled) return;
        setSites(sitesData.sites);
        setSecteurs(secteursData.secteurs);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <p>Chargement…</p>;
  if (error) return <p role="alert" style={{ color: 'crimson' }}>{error}</p>;

  return (
    <>
      <h2>Mes sites</h2>
      {successMessage && <p role="status" style={{ color: 'green' }}>{successMessage}</p>}
      <Link to="/client/sites/nouveau">Créer un site</Link>
      {sites.length === 0 ? (
        <p>Vous n'avez encore aucun site.</p>
      ) : (
        <ul>
          {sites.map((site) => {
            const [longitude, latitude] = site.localisation.coordinates;
            return (
              <li key={site._id}>
                <strong>{site.nom}</strong> – {site.adresse}
                <br />
                Secteur : {site.secteur.libelle}
                {!site.secteur.actif && ' (inactif)'}
                <br />
                Position : {latitude}, {longitude}
              </li>
            );
          })}
        </ul>
      )}

      <h2>Secteurs actifs</h2>
      {secteurs.length === 0 ? (
        <p>Aucun secteur actif.</p>
      ) : (
        <ul>
          {secteurs.map((secteur) => (
            <li key={secteur._id}>{secteur.libelle} ({secteur.code})</li>
          ))}
        </ul>
      )}
    </>
  );
}