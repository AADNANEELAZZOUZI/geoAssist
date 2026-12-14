const AppError = require('../utils/AppError');
const { parseRayon } = require('../utils/rayon');

const validateRayon = (req, res, next) => {
  if (parseRayon(req.query.rayon) === null) {
    return next(new AppError('Le rayon doit être un nombre compris entre 0,1 et 50 km', 400));
  }
  next();
};

module.exports = validateRayon;