import { Marker, Popup } from 'react-leaflet';
import { toLatLng } from '../../utils/geo';

export default function TechnicienMarker({ position }) {
  return (
    <Marker position={toLatLng(position)}>
      <Popup>Votre position</Popup>
    </Marker>
  );
}