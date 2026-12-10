const asyncHandler = require('../utils/asyncHandler');
const siteService = require('../services/site.service');

const getMySites = asyncHandler(async (req, res) => {
  const sites = await siteService.listSitesByClient(req.user.id);
  res.status(200).json({ sites });
});
//===========================================================
const createSite = asyncHandler(async (req, res) => {
  const { nom, adresse, secteur, localisation } = req.body;
  const site = await siteService.createSite(req.user.id, { nom, adresse, secteur, localisation });
  res.status(201).json({ site });
});

module.exports = { getMySites, createSite };