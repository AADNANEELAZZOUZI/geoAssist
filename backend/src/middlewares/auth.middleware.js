const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentification requise', 401));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET); 
    req.user = { id: payload.id, role: payload.role };    
    next();
  } catch (err) {
    next(new AppError('Session invalide ou expirée', 401));
  }
};

module.exports = authenticate;