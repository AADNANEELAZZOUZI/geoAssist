const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const secteurService = require('../services/secteur.service');

const getSecteurs = asyncHandler(async (req, res) => {
  const { actif } = req.query;
  if (actif !== undefined && actif !== 'true' && actif !== 'false') {
    throw new AppError('Le paramètre actif doit valoir true ou false', 400);
  }
  const secteurs = await secteurService.listSecteurs({ actifSeulement: actif === 'true' });
  res.status(200).json({ secteurs });
});

module.exports = { getSecteurs };