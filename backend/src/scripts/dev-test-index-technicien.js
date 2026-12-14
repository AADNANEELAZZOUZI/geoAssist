require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

const PREFIX = 'IDX-TEST';
const newId = () => new mongoose.Types.ObjectId();

const buildDoc = (label, overrides) => ({
  titre: `${PREFIX} ${label}`,
  description: 'Document temporaire pour tester l’index',
  client: newId(),
  site: newId(),
  secteur: newId(),
  localisation: { type: 'Point', coordinates: [0, 0] },
  ...overrides,
});

const isRefused = async (doc) => {
  try {
    await Intervention.create(doc);
    return false;
  } catch (err) {
    if (err.code === 11000 && err.keyPattern?.technicien) return true;
    throw err;
  }
};

(async () => {
  let allOk = true;

  const check = async (label, overrides, expectRefused) => {
    const refused = await isRefused(buildDoc(label, overrides));
    const ok = refused === expectRefused;
    if (!ok) allOk = false;
    console.log(`${ok ? 'OK    ' : 'ÉCHEC '} ${label} -> ${refused ? 'refusé (E11000)' : 'accepté'}`);
  };

  try {
    await connectDB();
    await Intervention.deleteMany({ titre: new RegExp(`^${PREFIX}`) });

    const indexes = await Intervention.collection.indexes();
    const index = indexes.find((i) => i.unique && i.key.technicien === 1);
    if (!index) {
      throw new Error('Index unique sur "technicien" ABSENT de MongoDB.');
    }
    console.log('Index trouvé :', JSON.stringify(index), '\n');

    const tech = newId();
    const autreTech = newId();

    await check('1. première mission affectee pour tech', { statut: STATUTS.AFFECTEE, technicien: tech }, false);
    await check('2. deuxième mission affectee, même tech', { statut: STATUTS.AFFECTEE, technicien: tech }, true);
    await check('3. mission en_cours, même tech', { statut: STATUTS.EN_COURS, technicien: tech }, true);
    await check('4. mission terminee, même tech', { statut: STATUTS.TERMINEE, technicien: tech }, false);
    await check('5. mission affectee, autre tech', { statut: STATUTS.AFFECTEE, technicien: autreTech }, false);
    await check('6. a_prendre_en_charge sans tech (1)', { statut: STATUTS.A_PRENDRE_EN_CHARGE, technicien: null }, false);
    await check('7. a_prendre_en_charge sans tech (2)', { statut: STATUTS.A_PRENDRE_EN_CHARGE, technicien: null }, false);

    await Intervention.create(buildDoc('8a', { statut: STATUTS.AFFECTEE, technicien: null }));
    const nullRefused = await isRefused(buildDoc('8b', { statut: STATUTS.AFFECTEE, technicien: null }));
    console.log(
      `\nInfo : deux missions affectee SANS technicien -> ${nullRefused ? 'refusé' : 'accepté'}` +
        (nullRefused ? ' (index sans condition $type)' : ' (index avec condition $type)')
    );

    console.log(allOk ? '\nSUCCESS : l’index unique partiel se comporte comme prévu.' : '\nÉCHEC : comportement inattendu.');
    if (!allOk) process.exitCode = 1;
  } catch (err) {
    console.error('\nErreur du test :', err.message);
    process.exitCode = 1;
  } finally {
    await Intervention.deleteMany({ titre: new RegExp(`^${PREFIX}`) });
    await mongoose.disconnect();
  }
})();