const mongoose = require('mongoose');
const bcrypt = require('bcrypt');


const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Le nom est obligatoire'], trim: true },
  email: {
    type: String,
    required: [true, "L'e-mail est obligatoire"],
    unique: true,
    lowercase: true,  
    trim: true,
  },
  motDePasse: { type: String, required: true, select: false }, 
  role: { type: String, enum: ['client', 'technicien'], required: true },
  
  disponible: { type: Boolean, default: false },            
  localisation: { type: pointSchema, default: undefined },
  positionMiseAJourLe: { type: Date },
});


userSchema.pre('save', async function () {
  if (!this.isModified('motDePasse')) return;
  this.motDePasse = await bcrypt.hash(this.motDePasse, 10);
});

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.motDePasse);
};

module.exports = mongoose.model('User', userSchema);