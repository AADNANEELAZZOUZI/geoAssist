const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { parseRayon } = require('../utils/rayon');

const validateTakeIntervention = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('Identifiant invalide', 400));
  }
  if (parseRayon(req.body && req.body.rayon) === null) {
    return next(new AppError('Le rayon doit être un nombre compris entre 0,1 et 50 km', 400));
  }
  next();
};

module.exports = validateTakeIntervention;