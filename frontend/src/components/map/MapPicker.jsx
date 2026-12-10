import { Marker, useMapEvents } from 'react-leaflet';
import MapView from './MapView';
import { toGeoJSONPoint, toLatLng } from '../../utils/geo';

function ClickHandler({ onChange }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng.wrap();
      onChange(toGeoJSONPoint(lat, lng));
    },
  });
  return null;
}

export default function MapPicker({ value, onChange, height }) {
  return (
    <>
      <MapView center={value ? toLatLng(value) : undefined} height={height}>
        <ClickHandler onChange={onChange} />
        {value && <Marker position={toLatLng(value)} />}
      </MapView>
      <p>
        {value
          ? `Longitude : ${value.coordinates[0].toFixed(5)} | Latitude : ${value.coordinates[1].toFixed(5)}`
          : 'Cliquez sur la carte pour choisir une position.'}
      </p>
    </>
  );
}