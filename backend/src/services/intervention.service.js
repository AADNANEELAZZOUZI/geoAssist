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
    localisation: { type: 'Point', coordinates: [...siteDoc.localisation.coordinates] },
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
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: { statut: STATUTS.A_PRENDRE_EN_CHARGE },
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

const EARTH_RADIUS_KM = 6378.1;

const takeIntervention = async (technicienId, interventionId, rayonKm) => {
  const technicien = await technicienService.verifyEligibility(technicienId);

  let updated;
  try {
    updated = await Intervention.findOneAndUpdate(
      {
        _id: interventionId,
        statut: STATUTS.A_PRENDRE_EN_CHARGE,
        localisation: {
          $geoWithin: {
            $centerSphere: [[...technicien.localisation.coordinates], rayonKm / EARTH_RADIUS_KM],
          },
        },
      },
      {
        $set: { statut: STATUTS.AFFECTEE, technicien: technicienId },
        $push: { historique: { statut: STATUTS.AFFECTEE, acteur: technicienId, date: new Date() } },
      },
      { new: true }
    ).populate([
      { path: 'site', select: 'nom adresse localisation' },
      { path: 'secteur', select: 'code libelle' },
    ]);
  } catch (err) {
    if (err.code === 11000 && err.keyPattern?.technicien) {
      throw new AppError('Vous avez déjà une mission active', 403);
    }
    throw err;
  }

  if (updated) return updated;

  const existing = await Intervention.findById(interventionId).select('statut');
  if (!existing) {
    throw new AppError('Intervention introuvable', 404);
  }
  if (existing.statut !== STATUTS.A_PRENDRE_EN_CHARGE) {
    throw new AppError('Cette intervention a déjà été prise en charge', 409);
  }
  throw new AppError('Cette intervention est hors du rayon indiqué', 400);
};

module.exports = { createIntervention, findNearby, takeIntervention };

