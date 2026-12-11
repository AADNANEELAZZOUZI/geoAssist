const Intervention = require('../models/Intervention');
const Site = require('../models/Site');
const AppError = require('../utils/AppError');
const { STATUTS } = require('../constants/statuts');
const Secteur = require('../models/Secteur');
const technicienService = require('./technicien.service');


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
const MAX_RESULTS = 5;

const findNearby = async (technicienId, rayonKm) => {
  const technicien = await technicienService.verifyEligibility(technicienId);

  const pipeline = [
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [...technicien.localisation.coordinates] },
        distanceField: 'distanceMetres',
        maxDistance: rayonKm * 1000,                       // rayon choisi, en mètres
        spherical: true,
        query: { statut: STATUTS.A_PRENDRE_EN_CHARGE },    // exclut affectée, en cours, terminée
      },
    },
    { $limit: MAX_RESULTS },
    { $lookup: { from: Site.collection.name, localField: 'site', foreignField: '_id', as: 'site' } },
    { $lookup: { from: Secteur.collection.name, localField: 'secteur', foreignField: '_id', as: 'secteur' } },
    { $unwind: '$site' },
    { $unwind: '$secteur' },
    {
      $project: {
        _id: 0,
        id: '$_id',
        titre: 1,
        nomSite: '$site.nom',
        secteur: { code: '$secteur.code', libelle: '$secteur.libelle' },
        distanceKm: { $round: [{ $divide: ['$distanceMetres', 1000] }, 2] },
      },
    },
  ];

  return Intervention.aggregate(pipeline);
};

module.exports = { createIntervention, findNearby };

