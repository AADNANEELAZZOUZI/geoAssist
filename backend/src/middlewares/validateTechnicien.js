const AppError = require('../utils/AppError');
const { isValidPoint } = require('../utils/geojson');

const validatePosition = (req, res, next) => {
  if (!isValidPoint(req.body && req.body.localisation)) {
    return next(new AppError('La localisation doit être un Point GeoJSON [longitude, latitude] valide', 400));
  }
  next();
};

const validateDisponibilite = (req, res, next) => {
  if (typeof (req.body && req.body.disponible) !== 'boolean') {
    return next(new AppError('Le champ disponible doit être un booléen', 400));
  }
  next();
};

module.exports = { validatePosition, validateDisponibilite };