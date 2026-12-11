require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Secteur = require('../models/Secteur');
const Site = require('../models/Site');
const Intervention = require('../models/Intervention');

const point = (longitude, latitude) => ({ type: 'Point', coordinates: [longitude, latitude] });

(async () => {
  await connectDB();
  await Intervention.init();

await Intervention.deleteMany({});
await Site.deleteMany({});
await Secteur.deleteMany({});
await User.deleteMany({ email: 'client2@geoassist.test' });

  const client1 = await User.findOne({ email: 'client1@geoassist.test' });
  const client2 = await User.create({
    nom: 'Client Deux', email: 'client2@geoassist.test', motDePasse: 'Password123', role: 'client',
  });

  const [casa, rabat, tanger] = await Secteur.create([
    { code: 'casa', libelle: 'Casablanca', actif: true },
    { code: 'rabat', libelle: 'Rabat', actif: true },
    { code: 'tanger', libelle: 'Tanger', actif: false },   // secteur inactif pour les tests
  ]);

  await Site.create([
    { nom: 'Atelier Maarif', adresse: 'Bd Zerktouni, Casablanca', client: client1._id, secteur: casa._id, localisation: point(-7.6, 33.58) },
    { nom: 'Entrepôt Agdal', adresse: 'Av. Fal Ould Oumeir, Rabat', client: client1._id, secteur: rabat._id, localisation: point(-6.85, 34.0) },
    { nom: 'Dépôt port', adresse: 'Zone portuaire, Tanger', client: client1._id, secteur: tanger._id, localisation: point(-5.83, 35.77) },
    { nom: 'Site du client 2', adresse: 'Casablanca centre', client: client2._id, secteur: casa._id, localisation: point(-7.59, 33.57) },
  ]);

  console.log('Données de test créées');
  await mongoose.disconnect();
})();