import { useState } from 'react';
import MapPicker from '../../components/map/MapPicker';

export default function MapTestPage() {
  const [point, setPoint] = useState(null);

  return (
    <>
      <h2>Test MapPicker</h2>
      <MapPicker value={point} onChange={setPoint} />
      <pre>{JSON.stringify(point, null, 2)}</pre>
    </>
  );
}