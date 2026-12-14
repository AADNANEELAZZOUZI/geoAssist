const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { TRANSITIONS } = require('../constants/statuts');

const validateChangeStatus = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('Identifiant invalide', 400));
  }
  
  const cible = req.body && req.body.statut;
  if (typeof cible !== 'string' || !Object.keys(TRANSITIONS).includes(cible)) {
    return next(new AppError('Le statut cible doit être en_cours ou terminee', 400));
  }
  next();
};

module.exports = validateChangeStatus;