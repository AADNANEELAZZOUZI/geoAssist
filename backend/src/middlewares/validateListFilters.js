const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { STATUT_VALUES } = require('../constants/statuts');

const validateListFilters = (req, res, next) => {
  const { statut, secteur } = req.query;

  if (statut !== undefined && (typeof statut !== 'string' || !STATUT_VALUES.includes(statut))) {
    return next(new AppError('Statut invalide', 400));
  }
  if (secteur !== undefined && (typeof secteur !== 'string' || !mongoose.isValidObjectId(secteur))) {
    return next(new AppError('Secteur invalide', 400));
  }
  next();
};

module.exports = validateListFilters;