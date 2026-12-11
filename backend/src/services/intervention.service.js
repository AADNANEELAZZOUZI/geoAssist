const Intervention = require('../models/Intervention');
const Site = require('../models/Site');
const AppError = require('../utils/AppError');
const { STATUTS } = require('../constants/statuts');

const createIntervention = async (clientId, { titre, description, site }) => {
  const siteDoc = await Site.findOne({ _id: site, client: clientId }).populate('secteur', 'actif');
  if (!siteDoc) {
    throw new AppError('Site introuvable', 404);
  }
  if (!siteDoc.secteur.actif) {
    throw new AppError('Le secteur de ce site est inactif : signalement impossible', 400);
  }

  const now = new Date();
  const intervention = await Intervention.create({
    titre,
    description,
    client: clientId,
    site: siteDoc._id,
    secteur: siteDoc.secteur._id,
    localisation: { type: 'Point', coordinates: [...siteDoc.localisation.coordinates] }, // copie
    statut: STATUTS.A_PRENDRE_EN_CHARGE,
    dateCreation: now,
    historique: [{ statut: STATUTS.A_PRENDRE_EN_CHARGE, acteur: clientId, date: now }],
  });

  return intervention.populate([
    { path: 'site', select: 'nom adresse' },
    { path: 'secteur', select: 'code libelle actif' },
  ]);
};

module.exports = { createIntervention };