const User = require('../models/User');
const AppError = require('../utils/AppError');
const { toPublicUser } = require('./auth.service');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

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
const verifyEligibility = async (technicienId) => {
  const technicien = await User.findById(technicienId);
  if (!technicien) {
    throw new AppError('Utilisateur introuvable', 404);
  }
  if (!technicien.disponible) {
    throw new AppError('Vous devez être disponible pour effectuer cette action', 403);
  }
  if (!technicien.localisation) {
    throw new AppError("Enregistrez votre position avant d'effectuer cette action", 403);
  }
  const missionActive = await Intervention.exists({
    technicien: technicienId,
    statut: { $in: [STATUTS.AFFECTEE, STATUTS.EN_COURS] },
  });
  if (missionActive) {
    throw new AppError('Vous avez déjà une mission active', 403);
  }
  return technicien;
};

module.exports = { updatePosition, updateDisponibilite, verifyEligibility };