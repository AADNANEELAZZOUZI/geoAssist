import { Marker, Popup } from 'react-leaflet';
import { toLatLng } from '../../utils/geo';
import { STATUT_LABELS } from '../../utils/statuts';

export default function InterventionMarkers({ interventions }) {
  return interventions.map((item) => (
    <Marker key={item._id} position={toLatLng(item.localisation)}>
      <Popup>
        <strong>{item.titre}</strong>
        <br />
        Site : {item.site.nom}
        <br />
        Statut : {STATUT_LABELS[item.statut]}
      </Popup>
    </Marker>
  ));
}