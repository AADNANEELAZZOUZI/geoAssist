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

module.exports = { createIntervention };