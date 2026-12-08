const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const toPublicUser = (user) => {
  const base = { id: user.id, nom: user.nom, email: user.email, role: user.role };
  if (user.role === 'technicien') {
    return {
      ...base,
      disponible: user.disponible,
      localisation: user.localisation,
      positionMiseAJourLe: user.positionMiseAJourLe,
    };
  }
  return base;
};

const login = async (email, password) => {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+motDePasse');
  const valid = user && (await user.comparePassword(password));

  if (!valid) {
    throw new AppError('E-mail ou mot de passe invalide', 401);
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  return { token, user: toPublicUser(user) };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Utilisateur introuvable', 404);
  }
  return toPublicUser(user);
};

module.exports = { login, toPublicUser, getProfile };