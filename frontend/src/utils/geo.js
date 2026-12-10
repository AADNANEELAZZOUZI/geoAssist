// Leaflet : [latitude, longitude]  |  GeoJSON : [longitude, latitude]
export const toGeoJSONPoint = (lat, lng) => ({
  type: 'Point',
  coordinates: [lng, lat],
});

export const toLatLng = (point) => [point.coordinates[1], point.coordinates[0]];