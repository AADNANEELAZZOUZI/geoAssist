require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

const REF = { lat: 33.5731, lng: -7.5898 };   // position du technicien
const KM_PER_DEG_LAT = 111.195;
const FLOW = [STATUTS.A_PRENDRE_EN_CHARGE, STATUTS.AFFECTEE, STATUTS.EN_COURS, STATUTS.TERMINEE];

const pointNorth = (km) => ({ type: 'Point', coordinates: [REF.lng, REF.lat + km / KM_PER_DEG_LAT] });

const ensureTechnicien = async (email, nom) => {
  const tech = (await User.findOne({ email })) || new User({ nom, email, motDePasse: 'Password123', role: 'technicien' });
  tech.disponible = true;
  tech.localisation = { type: 'Point', coordinates: [REF.lng, REF.lat] };
  tech.positionMiseAJourLe = new Date();
  return tech.save();
};

(async () => {
  await connectDB();
  await Intervention.init();

  const client1 = await User.findOne({ email: 'client1@geoassist.test' });
  if (!client1) throw new Error("Lance d'abord dev-create-users.js");

  const casa = await Secteur.findOneAndUpdate(
    { code: 'CASA' },
    { libelle: 'Casablanca', actif: true },
    { upsert: true, new: true }
  );
  const tech1 = await ensureTechnicien('tech1@geoassist.test', 'Technicien Test');
  const tech2 = await ensureTechnicien('tech2@geoassist.test', 'Technicien Deux');
  const tech3 = await ensureTechnicien('tech3@geoassist.test', 'Technicien Trois');

  await Intervention.deleteMany({ titre: /^PROX/ });
  await Site.deleteMany({ nom: /^PROX/ });

  const createCase = async ({ km, statut, technicien = null }) => {
    const localisation = pointNorth(km);
    const site = await Site.create({
      nom: `PROX Site ${km} km`, adresse: 'Adresse de test',
      client: client1._id, secteur: casa._id, localisation,
    });
    const steps = FLOW.slice(0, FLOW.indexOf(statut) + 1);
    const start = Date.now() - 4 * 3600e3;
    const at = (i) => new Date(start + i * 3600e3);
    await Intervention.create({
      titre: `PROX Panne à ${km} km (${statut})`, description: 'Donnée de test',
      client: client1._id, site: site._id, secteur: casa._id, technicien, localisation, statut,
      dateCreation: at(0),
      dateCloture: statut === STATUTS.TERMINEE ? at(steps.length - 1) : null,
      historique: steps.map((s, i) => ({ statut: s, acteur: i === 0 ? client1._id : technicien._id, date: at(i) })),
    });
  };

  for (const km of [0.5, 2, 4, 8, 15, 30, 45, 80]) {
    await createCase({ km, statut: STATUTS.A_PRENDRE_EN_CHARGE });
  }
  await createCase({ km: 1, statut: STATUTS.AFFECTEE, technicien: tech2 });
  await createCase({ km: 1.5, statut: STATUTS.EN_COURS, technicien: tech3 });
  await createCase({ km: 2.5, statut: STATUTS.TERMINEE, technicien: tech1 }); 
  await ensureTechnicien('tech4@geoassist.test', 'Technicien Quatre');
  console.log('Données de recherche créées');
  await mongoose.disconnect();
})();