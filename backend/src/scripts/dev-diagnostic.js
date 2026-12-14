require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

(async () => {
  try {
    await connectDB();

    const { version } = await mongoose.connection.db.admin().command({ buildInfo: 1 });
    console.log(`Version MongoDB : ${version}`);

    const techniciens = await User.find({ role: 'technicien' }).select('email disponible');
    for (const tech of techniciens) {
      const missions = await Intervention.find({
        technicien: tech._id,
        statut: { $in: [STATUTS.AFFECTEE, STATUTS.EN_COURS] },
      }).select('titre statut');

      console.log(`\n${tech.email} (disponible : ${tech.disponible}) -> ${missions.length} mission(s) active(s)`);
      missions.forEach((m) => console.log(`   - [${m.statut}] ${m.titre} (${m._id})`));
    }

    console.log('\nIndex de la collection interventions :');
    const indexes = await Intervention.collection.indexes();
    indexes.forEach((idx) => console.log(JSON.stringify(idx)));
  } catch (err) {
    console.error('Erreur du diagnostic :', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();