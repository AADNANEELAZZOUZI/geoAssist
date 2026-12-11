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

module.exports = { createIntervention, getNearby };