import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MapPicker from '../../components/map/MapPicker';
import { fetchActiveSecteurs } from '../../services/secteurService';
import { createSite } from '../../services/siteService';

export default function SiteCreatePage() {
  const navigate = useNavigate();
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nom, setNom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [secteur, setSecteur] = useState('');
  const [localisation, setLocalisation] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchActiveSecteurs();
        if (!cancelled) setSecteurs(data.secteurs);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const validate = () => {
    if (!nom.trim()) return 'Le nom est obligatoire';
    if (!adresse.trim()) return "L'adresse est obligatoire";
    if (!secteur) return 'Choisissez un secteur';
    if (!localisation) return 'Cliquez sur la carte pour placer le site';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await createSite({ nom: nom.trim(), adresse: adresse.trim(), secteur, localisation });
      navigate('/client/sites', { state: { message: 'Site créé avec succès.' } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return <p>Chargement…</p>;

  return (
    <>
      <h2>Créer un site</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Nom
          <input value={nom} onChange={(e) => setNom(e.target.value)} />
        </label>
        <label>
          Adresse
          <input value={adresse} onChange={(e) => setAdresse(e.target.value)} />
        </label>
        <label>
          Secteur
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)}>
            <option value="">-- Choisir un secteur actif --</option>
            {secteurs.map((s) => (
              <option key={s._id} value={s._id}>{s.libelle} ({s.code})</option>
            ))}
          </select>
        </label>

        <p>Position du site :</p>
        <MapPicker value={localisation} onChange={setLocalisation} />

        {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Création…' : 'Créer le site'}
        </button>{' '}
        <Link to="/client/sites">Annuler</Link>
      </form>
    </>
  );
}