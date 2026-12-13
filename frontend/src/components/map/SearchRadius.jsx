import { useEffect } from 'react';
import L from 'leaflet';
import { Circle, useMap } from 'react-leaflet';
import { toLatLng } from '../../utils/geo';

export default function SearchRadius({ point, radiusKm }) {
  const map = useMap();
  const [lat, lng] = toLatLng(point);

  useEffect(() => {
    const bounds = L.latLng(lat, lng).toBounds(radiusKm * 2 * 1000);
    map.fitBounds(bounds);
  }, [map, lat, lng, radiusKm]);

  return <Circle center={[lat, lng]} radius={radiusKm * 1000} />;
}