const mongoose = require('mongoose');
const pointSchema = require('./schemas/pointSchema');
const { STATUTS, STATUT_VALUES } = require('../constants/statuts');

const historiqueSchema = new mongoose.Schema(
  {
    statut: { type: String, enum: STATUT_VALUES, required: true },
    acteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: [true, 'La note est obligatoire'],
      trim: true,
      minlength: [1, 'La note est obligatoire'],
      maxlength: [1000, 'La note ne peut pas dépasser 1000 caractères'],
    },
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const interventionSchema = new mongoose.Schema({
  titre: { type: String, required: [true, 'Le titre est obligatoire'], trim: true },
  description: { type: String, required: [true, 'La description est obligatoire'], trim: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: 'Secteur', required: true },
  technicien: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  localisation: { type: pointSchema, required: true },
  statut: { type: String, enum: STATUT_VALUES, default: STATUTS.A_PRENDRE_EN_CHARGE },
  dateCreation: { type: Date, default: Date.now },
  dateCloture: { type: Date, default: null },
  historique: { type: [historiqueSchema], default: [] },
  notes: { type: [noteSchema], default: [] },
});

interventionSchema.index({ localisation: '2dsphere' });

interventionSchema.index(
  { technicien: 1 },
  {
    unique: true,
    partialFilterExpression: {
      technicien: { $type: 'objectId' },
      statut: { $in: [STATUTS.AFFECTEE, STATUTS.EN_COURS] },
    },
  }
);

module.exports = mongoose.model('Intervention', interventionSchema);