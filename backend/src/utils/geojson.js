const isValidCoordinates = (coordinates) =>
  Array.isArray(coordinates) &&
  coordinates.length === 2 &&
  coordinates.every(Number.isFinite) &&
  coordinates[0] >= -180 && coordinates[0] <= 180 &&
  coordinates[1] >= -90 && coordinates[1] <= 90;

const isValidPoint = (point) =>
  Boolean(point) &&
  typeof point === 'object' &&
  point.type === 'Point' &&
  isValidCoordinates(point.coordinates);

module.exports = { isValidCoordinates, isValidPoint };