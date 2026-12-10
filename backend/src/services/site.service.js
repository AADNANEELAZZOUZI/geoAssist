const Site = require('../models/Site');
const Secteur = require('../models/Secteur');
const AppError = require('../utils/AppError');

const listSitesByClient = (clientId) =>
  Site.find({ client: clientId })
    .populate('secteur', 'code libelle actif')
    .sort({ nom: 1 });

const createSite = async (clientId, { nom, adresse, secteur, localisation }) => {
  const secteurDoc = await Secteur.findById(secteur);
  if (!secteurDoc || !secteurDoc.actif) {
    throw new AppError('Secteur invalide ou inactif', 400);
  }

  const site = await Site.create({ 
    nom, 
    adresse, 
    secteur : secteurDoc._id, 
    localisation : { type: 'Point', coordinates: localisation.coordinates }, 
    client: clientId 
});
return site.populate('secteur', 'code libelle actif');
};

module.exports = { listSitesByClient, createSite };