import { useState } from 'react';
import MapPicker from '../../components/map/MapPicker';
import { useAuth } from '../../context/AuthContext';
import { saveDisponibilite, savePosition } from '../../services/technicienService';
import { toGeoJSONPoint } from '../../utils/geo';

export default function PositionPage() {
  const { user, updateUser } = useAuth();
  const [draft, setDraft] = useState(user.localisation || null);
  const [mapKey, setMapKey] = useState(0);                         
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingDispo, setTogglingDispo] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleGeolocate = () => {
    setError('');
    setInfo('');
    if (!('geolocation' in navigator)) {
      setError("La géolocalisation n'est pas disponible. Cliquez sur la carte pour saisir votre position.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDraft(toGeoJSONPoint(coords.latitude, coords.longitude));
        setMapKey((key) => key + 1);
        setLocating(false);
      },
      (geoError) => {
        setLocating(false);
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Autorisation refusée. Cliquez sur la carte pour saisir votre position manuellement.'
            : 'Position introuvable. Cliquez sur la carte pour la saisir manuellement.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSavePosition = async () => {
    if (!draft) {
      setError('Choisissez une position (bouton ou clic sur la carte).');
      return;
    }
    setError('');
    setInfo('');
    setSaving(true);
    try {
      const { user: updated } = await savePosition(draft);
      updateUser(updated);
      setInfo('Position enregistrée.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDispo = async () => {
    setError('');
    setInfo('');
    setTogglingDispo(true);
    try {
      const { user: updated } = await saveDisponibilite(!user.disponible);
      updateUser(updated);
      setInfo(updated.disponible ? 'Vous êtes disponible.' : 'Vous êtes indisponible.');
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingDispo(false);
    }
  };

  return (
    <>
      <h2>Disponibilité</h2>
      <p>
        Statut actuel : <strong>{user.disponible ? 'Disponible' : 'Indisponible'}</strong>{' '}
        <button onClick={handleToggleDispo} disabled={togglingDispo}>
          {user.disponible ? 'Me déclarer indisponible' : 'Me déclarer disponible'}
        </button>
      </p>

      <h2>Ma position</h2>
      <p>
        {user.positionMiseAJourLe
          ? `Dernière position enregistrée le ${new Date(user.positionMiseAJourLe).toLocaleString('fr-FR')}.`
          : "Aucune position enregistrée pour l'instant."}
      </p>

      <button onClick={handleGeolocate} disabled={locating}>
        {locating ? 'Localisation…' : 'Utiliser ma position'}
      </button>
      <MapPicker key={mapKey} value={draft} onChange={setDraft} />
      <button onClick={handleSavePosition} disabled={saving}>
        {saving ? 'Enregistrement…' : 'Enregistrer la position'}
      </button>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      {info && <p role="status" style={{ color: 'green' }}>{info}</p>}
    </>
  );
}