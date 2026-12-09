const Secteur = require('../models/Secteur');

const listSecteurs = ({ actifSeulement }) => {
  const filter = actifSeulement ? { actif: true } : {};
  return Secteur.find(filter).sort({ libelle: 1 });
};

module.exports = { listSecteurs };