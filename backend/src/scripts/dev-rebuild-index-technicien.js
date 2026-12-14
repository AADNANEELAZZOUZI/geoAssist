require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Intervention = require('../models/Intervention');

const INDEX_NAME = 'technicien_1';

const findInDb = async () => {
  const indexes = await Intervention.collection.indexes();
  return indexes.find((i) => i.name === INDEX_NAME);
};

(async () => {
  try {
    await connectDB();

    const declared = Intervention.schema.indexes().find(([fields]) => fields.technicien === 1);
    if (!declared) {
      throw new Error('Aucun index sur "technicien" déclaré dans Intervention.js');
    }
    const declaredFilter = declared[1].partialFilterExpression;
    console.log('Déclaré dans le code  :', JSON.stringify(declaredFilter));

    const before = await findInDb();
    console.log('Présent dans MongoDB  :', before ? JSON.stringify(before.partialFilterExpression) : 'aucun');

    if (before && JSON.stringify(before.partialFilterExpression) === JSON.stringify(declaredFilter)) {
      console.log('\nL’index est déjà identique au code : rien à faire.');
      return;
    }

    if (before) {
      await Intervention.collection.dropIndex(INDEX_NAME);
      console.log(`\nIndex ${INDEX_NAME} supprimé.`);
    }

    await Intervention.createIndexes();

    const after = await findInDb();
    console.log('Après reconstruction  :', after ? JSON.stringify(after.partialFilterExpression) : 'aucun');
  } catch (err) {
    console.error('\nErreur :', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();