const AppError = require('../utils/AppError');

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Accès interdit pour votre rôle', 403));
  }
  next();
};

module.exports = authorizeRoles;