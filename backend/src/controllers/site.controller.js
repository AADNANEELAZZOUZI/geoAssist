const asyncHandler = require('../utils/asyncHandler');
const siteService = require('../services/site.service');

const getMySites = asyncHandler(async (req, res) => {
  const sites = await siteService.listSitesByClient(req.user.id);
  res.status(200).json({ sites });
});

module.exports = { getMySites };