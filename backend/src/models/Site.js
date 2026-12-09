const mongoose = require('mongoose');
const pointSchema = require('./schemas/pointSchema');

const siteSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Le nom est obligatoire'], trim: true },
  adresse: { type: String, required: [true, "L'adresse est obligatoire"], trim: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: 'Secteur', required: true },
  localisation: { type: pointSchema, required: true },
});

module.exports = mongoose.model('Site', siteSchema);