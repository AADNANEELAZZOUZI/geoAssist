const asyncHandler = require('../utils/asyncHandler');
const technicienService = require('../services/technicien.service');

const updatePosition = asyncHandler(async (req, res) => {
  const user = await technicienService.updatePosition(req.user.id, req.body.localisation);
  res.status(200).json({ user });
});

const updateDisponibilite = asyncHandler(async (req, res) => {
  const user = await technicienService.updateDisponibilite(req.user.id, req.body.disponible);
  res.status(200).json({ user });
});

module.exports = { updatePosition, updateDisponibilite };