const AppError = require('../utils/AppError');

const RAYON_MIN_KM = 0.1;
const RAYON_MAX_KM = 50;

const validateRayon = (req, res, next) => {
  const raw = req.query.rayon;
  const rayon = Number(raw);

  if (typeof raw !== 'string' || !Number.isFinite(rayon) || rayon < RAYON_MIN_KM || rayon > RAYON_MAX_KM) {
    return next(new AppError('Le rayon doit être un nombre compris entre 0,1 et 50 km', 400));
  }
  next();
};

module.exports = validateRayon;