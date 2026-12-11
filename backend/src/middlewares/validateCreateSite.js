const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { isValidPoint } = require('../utils/geojson');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const validateCreateSite = (req, res, next) => {
  const { nom, adresse, secteur, localisation } = req.body || {};

  if (!isNonEmptyString(nom)) return next(new AppError('Le nom est obligatoire', 400));
  if (!isNonEmptyString(adresse)) return next(new AppError("L'adresse est obligatoire", 400));
  if (typeof secteur !== 'string' || !mongoose.isValidObjectId(secteur)) {
    return next(new AppError('Le secteur est invalide', 400));
  }
  if (!isValidPoint(localisation)) {
    return next(new AppError('La localisation doit être un Point GeoJSON [longitude, latitude] valide', 400));
  }
  next();
};

module.exports = validateCreateSite;