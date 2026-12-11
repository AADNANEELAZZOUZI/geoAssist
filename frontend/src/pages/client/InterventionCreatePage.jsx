import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Marker, Popup } from 'react-leaflet';
import MapView from '../../components/map/MapView';
import { fetchSites } from '../../services/siteService';
import { createIntervention } from '../../services/interventionService';
import { toLatLng } from '../../utils/geo';
import { STATUT_LABELS } from '../../utils/statuts';

export default function InterventionCreatePage() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [siteId, setSiteId] = useState('');
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchSites();
        if (!cancelled) setSites(data.sites);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // Un site dont le secteur est inactif ne peut pas recevoir de signalement
  const eligibleSites = sites.filter((site) => site.secteur.actif);
  const blockedCount = sites.length - eligibleSites.length;
  const selectedSite = eligibleSites.find((site) => site._id === siteId);

  const validate = () => {
    if (!siteId) return 'Choisissez un site';
    if (!titre.trim()) return 'Le titre est obligatoire';
    if (!description.trim()) return 'La description est obligatoire';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { intervention } = await createIntervention({
        site: siteId,
        titre: titre.trim(),
        description: description.trim(),
      });
      setSuccess(`Panne signalée. Statut : ${STATUT_LABELS[intervention.statut]}.`);
      setTitre('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Chargement…</p>;

  if (eligibleSites.length === 0) {
    return (
      <>
        <h2>Signaler une panne</h2>
        <p>Aucun site disponible pour un signalement.</p>
        <Link to="/client/sites/nouveau">Créer un site</Link>
      </>
    );
  }

  return (
    <>
      <h2>Signaler une panne</h2>
      {blockedCount > 0 && (
        <p>{blockedCount} site(s) ne peuvent pas être signalés : leur secteur est inactif.</p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Site
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)}>
            <option value="">-- Choisir un site --</option>
            {eligibleSites.map((site) => (
              <option key={site._id} value={site._id}>
                {site.nom} ({site.secteur.libelle})
              </option>
            ))}
          </select>
        </label>

        {selectedSite && (
          // key : force Leaflet à se recentrer quand on change de site
          <MapView key={selectedSite._id} center={toLatLng(selectedSite.localisation)} zoom={14} height="250px">
            <Marker position={toLatLng(selectedSite.localisation)}>
              <Popup>{selectedSite.nom}</Popup>
            </Marker>
          </MapView>
        )}

        <label>
          Titre
          <input value={titre} onChange={(e) => setTitre(e.target.value)} />
        </label>
        <label>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
        </label>

        {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
        {success && <p role="status" style={{ color: 'green' }}>{success}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Envoi…' : 'Signaler la panne'}
        </button>
      </form>
    </>
  );
}