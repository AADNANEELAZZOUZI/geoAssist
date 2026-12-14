import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export default function FitToPoints({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    map.fitBounds(points, { padding: [30, 30], maxZoom: 15 });
  }, [map, points]);

  return null;
}