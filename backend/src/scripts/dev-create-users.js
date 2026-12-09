// hado hi comptes bax ntester
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  await connectDB();
  await User.deleteMany({ email: /@geoassist\.test$/ });
  await User.create([
    { nom: 'Client Test', email: 'client1@geoassist.test', motDePasse: 'Password123', role: 'client' },
    { nom: 'Technicien Test', email: 'tech1@geoassist.test', motDePasse: 'Password123', role: 'technicien' },
  ]);
  console.log('Comptes de test créés');
  await mongoose.disconnect();
})();