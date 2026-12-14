require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

const REF = { lat: 31.6295, lng: -7.9811 };
const KM_PER_DEG_LAT = 111.195;
const PASSWORD = 'Password123';
const CLIENT_EMAIL = 'conc-client@geoassist.test';
const TECH_EMAIL = 'conc-tech@geoassist.test';

const pointNorth = (km) => ({
  type: 'Point',
  coordinates: [REF.lng, REF.lat + km / KM_PER_DEG_LAT],
});

const ensureClient = async () => {
  const client =
    (await User.findOne({ email: CLIENT_EMAIL })) ||
    new User({ nom: 'Client Concurrence', email: CLIENT_EMAIL, motDePasse: PASSWORD, role: 'client' });
  return client.save();
};

const ensureTechnicien = async () => {
  const tech =
    (await User.findOne({ email: TECH_EMAIL })) ||
    new User({ nom: 'Technicien Concurrence', email: TECH_EMAIL, motDePasse: PASSWORD, role: 'technicien' });
  tech.disponible = true;
  tech.localisation = { type: 'Point', coordinates: [REF.lng, REF.lat] };
  tech.positionMiseAJourLe = new Date();
  return tech.save();
};

(async () => {
  try {
    await connectDB();

    const client = await ensureClient();
    const technicien = await ensureTechnicien();
    const secteur = await Secteur.findOneAndUpdate(
      { code: 'CONC' },
      { libelle: 'Concurrence (test)', actif: true },
      { upsert: true, new: true }
    );

    await Intervention.deleteMany({ client: client._id });
    await Site.deleteMany({ client: client._id });

    const createCase = async ({ km, titre }) => {
      const localisation = pointNorth(km);
      const site = await Site.create({
        nom: `CONC Site ${km} km`,
        adresse: 'Adresse de test (concurrence)',
        client: client._id,
        secteur: secteur._id,
        localisation,
      });
      const now = new Date();
      return Intervention.create({
        titre,
        description: 'Donnée de test (concurrence)',
        client: client._id,
        site: site._id,
        secteur: secteur._id,
        localisation,
        statut: STATUTS.A_PRENDRE_EN_CHARGE,
        dateCreation: now,
        historique: [{ statut: STATUTS.A_PRENDRE_EN_CHARGE, acteur: client._id, date: now }],
      });
    };

    const i1 = await createCase({ km: 0.5, titre: 'CONC Panne A (0.5 km)' });
    const i2 = await createCase({ km: 1.2, titre: 'CONC Panne B (1.2 km)' });

    console.log('Données de concurrence créées :');
    console.log(`  Technicien : ${technicien.email} (mot de passe : ${PASSWORD})`);
    console.log(`  Client     : ${client.email}`);
    console.log(`  ${i1.titre} -> ${i1._id}`);
    console.log(`  ${i2.titre} -> ${i2._id}`);
  } catch (err) {
    console.error('Erreur du script :', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();