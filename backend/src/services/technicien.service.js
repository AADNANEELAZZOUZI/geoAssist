const User = require('../models/User');
const AppError = require('../utils/AppError');
const { toPublicUser } = require('./auth.service');

const updateOrFail = async (userId, update) => {
  const user = await User.findByIdAndUpdate(userId, { $set: update }, { new: true, runValidators: true });
  if (!user) {
    throw new AppError('Utilisateur introuvable', 404);
  }
  return toPublicUser(user);
};

const updatePosition = (userId, localisation) =>
  updateOrFail(userId, {
    localisation: { type: 'Point', coordinates: [...localisation.coordinates] },
    positionMiseAJourLe: new Date(),
  });

const updateDisponibilite = (userId, disponible) => updateOrFail(userId, { disponible });

module.exports = { updatePosition, updateDisponibilite };