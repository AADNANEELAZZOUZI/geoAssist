const Site = require('../models/Site');

const listSitesByClient = (clientId) =>
  Site.find({ client: clientId })
    .populate('secteur', 'code libelle actif')
    .sort({ nom: 1 });

module.exports = { listSitesByClient };