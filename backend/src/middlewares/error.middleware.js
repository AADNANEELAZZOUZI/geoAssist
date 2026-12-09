const AppError = require('../utils/AppError');

const notFound = (req, res, next) => {
  next(new AppError(`Route introuvable : ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {        
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {         
    status = 400;
    message = 'Identifiant invalide';
  } else if (err.code === 11000) {               
    status = 409;
    message = 'Cette valeur existe déjà';
  }

  if (status === 500) {
    console.error(err);                         
    message = 'Erreur interne du serveur';
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };