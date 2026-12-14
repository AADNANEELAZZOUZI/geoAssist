const asyncHandler = require('../utils/asyncHandler');
const interventionService = require('../services/intervention.service');

const createIntervention = asyncHandler(async (req, res) => {
  const { titre, description, site } = req.body;
  const intervention = await interventionService.createIntervention(req.user.id, {
    titre,
    description,
    site,
  });
  res.status(201).json({ intervention });
});
const getNearby = asyncHandler(async (req, res) => {
  const rayon = Number(req.query.rayon);
  const interventions = await interventionService.findNearby(req.user.id, rayon);
  res.status(200).json({ rayon, interventions });
});
const takeIntervention = asyncHandler(async (req, res) => {
  const rayon = Number(req.body.rayon);

  const intervention = await interventionService.takeIntervention(
    req.user.id,
    req.params.id,
    rayon
  );

  res.status(200).json({ intervention });
});
const getMissions = asyncHandler(async (req, res) => {
  const { statut, secteur } = req.query;
  const interventions = await interventionService.listMissions(req.user.id, { statut, secteur });
  res.status(200).json({ interventions });
});

const changeStatus = asyncHandler(async (req, res) => {
  const intervention = await interventionService.changeStatus(req.user.id, req.params.id, req.body.statut);
  res.status(200).json({ intervention });
});

module.exports = { createIntervention, getNearby, takeIntervention, getMissions, changeStatus };

