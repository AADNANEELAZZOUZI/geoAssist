import { MapContainer, TileLayer } from 'react-leaflet';
import '../../utils/leafletIcon';

export const DEFAULT_CENTER = [33.5731, -7.5898];

export default function MapView({ center = DEFAULT_CENTER, zoom = 11, height = '400px', children }) {
  return (
    <MapContainer center={center} zoom={zoom} style={{ height, width: '100%' }}>
      <TileLayer
        attribution="&copy; contributeurs OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {children}
    </MapContainer>
  );
}