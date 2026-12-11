const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const validateCreateIntervention = (req, res, next) => {
  const { titre, description, site } = req.body || {};

  if (!isNonEmptyString(titre)) return next(new AppError('Le titre est obligatoire', 400));
  if (!isNonEmptyString(description)) return next(new AppError('La description est obligatoire', 400));
  if (typeof site !== 'string' || !mongoose.isValidObjectId(site)) {
    return next(new AppError('Le site est invalide', 400));
  }
  next();
};

module.exports = validateCreateIntervention;