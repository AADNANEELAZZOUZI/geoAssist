import { useState } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../../components/map/MapView';
import TechnicienMarker from '../../components/map/TechnicienMarker';
import SearchRadius from '../../components/map/SearchRadius';
import { useAuth } from '../../context/AuthContext';
import { searchNearbyInterventions } from '../../services/interventionService';
import { toLatLng } from '../../utils/geo';

const RAYON_MIN = 0.1;
const RAYON_MAX = 50;

export default function SearchPage() {
  const { user } = useAuth();
  const [rayon, setRayon] = useState('5');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = Number(rayon.replace(',', '.'));
    if (!Number.isFinite(value) || value < RAYON_MIN || value > RAYON_MAX) {
      setError('Le rayon doit être compris entre 0,1 et 50 km.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      setResult(await searchNearbyInterventions(value));
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user.localisation) {
    return (
      <>
        <h2>Rechercher des interventions</h2>
        <p>Enregistrez d'abord votre position pour pouvoir rechercher.</p>
        <Link to="/technicien/position">Enregistrer ma position</Link>
      </>
    );
  }

  return (
    <>
      <h2>Rechercher des interventions à proximité</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Rayon (km, de 0,1 à 50)
          <input value={rayon} onChange={(e) => setRayon(e.target.value)} inputMode="decimal" />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Recherche…' : 'Rechercher'}
        </button>
      </form>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      <MapView center={toLatLng(user.localisation)} height="350px">
        <TechnicienMarker position={user.localisation} />
        {result && <SearchRadius point={user.localisation} radiusKm={result.rayon} />}
      </MapView>

      {result && (
        result.interventions.length === 0 ? (
          <p>Aucune intervention ouverte dans un rayon de {result.rayon} km.</p>
        ) : (
          <>
            <h3>{result.interventions.length} intervention(s), de la plus proche à la plus éloignée</h3>
            <ol>
              {result.interventions.map((item) => (
                <li key={item.id}>
                  <strong>{item.titre}</strong>
                  <br />
                  Site : {item.nomSite} | Secteur : {item.secteur.libelle}
                  <br />
                  Distance à vol d'oiseau : {item.distanceKm} km
                </li>
              ))}
            </ol>
          </>
        )
      )}
    </>
  );
}