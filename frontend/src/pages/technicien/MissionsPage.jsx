import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../../components/map/MapView';
import InterventionMarkers from '../../components/map/InterventionMarkers';
import FitToPoints from '../../components/map/FitToPoints';
import { changeInterventionStatus, fetchMissions } from '../../services/interventionService';
import { toLatLng } from '../../utils/geo';
import { STATUT_LABELS } from '../../utils/statuts';

export default function MissionsPage() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const loadMissions = useCallback(async () => {
    try {
      const data = await fetchMissions();
      setMissions(data.interventions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  const points = useMemo(() => missions.map((m) => toLatLng(m.localisation)), [missions]);

  const handleChange = async (mission, cible, question, successMessage) => {
    if (!window.confirm(question)) return;
    setError('');
    setInfo('');
    setActionId(mission._id);
    try {
      await changeInterventionStatus(mission._id, cible);
      setInfo(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      await loadMissions();
      setActionId(null);
    }
  };

  if (loading) return <p>Chargement…</p>;

  return (
    <>
      <h2>Mes missions</h2>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      {info && <p role="status" style={{ color: 'green' }}>{info}</p>}

      {missions.length === 0 ? (
        <>
          <p>Vous n'avez aucune mission pour l'instant.</p>
          <Link to="/technicien/recherche">Rechercher des interventions</Link>
        </>
      ) : (
        <>
          <MapView height="300px">
            <FitToPoints points={points} />
            <InterventionMarkers interventions={missions} />
          </MapView>

          <ul>
            {missions.map((mission) => (
              <li key={mission._id}>
                <strong>{mission.titre}</strong> – {STATUT_LABELS[mission.statut]}
                <br />
                {mission.description}
                <br />
                Site : {mission.site.nom} ({mission.site.adresse}) | Secteur : {mission.secteur.libelle}
                <br />
                Créée le {new Date(mission.dateCreation).toLocaleString('fr-FR')}
                {mission.dateCloture &&
                  ` | Clôturée le ${new Date(mission.dateCloture).toLocaleString('fr-FR')}`}
                <br />
                {mission.statut === 'affectee' && (
                  <button
                    onClick={() =>
                      handleChange(mission, 'en_cours', `Démarrer « ${mission.titre} » ?`, 'Intervention démarrée.')
                    }
                    disabled={actionId !== null}
                  >
                    {actionId === mission._id ? 'En cours…' : 'Démarrer'}
                  </button>
                )}
                {mission.statut === 'en_cours' && (
                  <button
                    onClick={() =>
                      handleChange(
                        mission,
                        'terminee',
                        `Terminer « ${mission.titre} » ?`,
                        'Intervention terminée. Vous pouvez de nouveau rechercher des demandes.'
                      )
                    }
                    disabled={actionId !== null}
                  >
                    {actionId === mission._id ? 'Clôture…' : 'Terminer'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}