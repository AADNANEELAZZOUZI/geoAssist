const AppError = require('../utils/AppError');

// Route inconnue -> 404
const notFound = (req, res, next) => {
  next(new AppError(`Route introuvable : ${req.method} ${req.originalUrl}`, 404));
};

// Express reconnaît un gestionnaire d'erreurs à ses 4 paramètres
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {          // validation Mongoose
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {         // identifiant MongoDB invalide
    status = 400;
    message = 'Identifiant invalide';
  } else if (err.code === 11000) {               // doublon sur un champ unique
    status = 409;
    message = 'Cette valeur existe déjà';
  }

  if (status === 500) {
    console.error(err);                          // détail uniquement dans les logs
    message = 'Erreur interne du serveur';
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };