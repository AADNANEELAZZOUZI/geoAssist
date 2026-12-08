const AppError = require('../utils/AppError');

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return next(new AppError('E-mail et mot de passe requis', 400));
  }
  next();
};

module.exports = validateLogin;