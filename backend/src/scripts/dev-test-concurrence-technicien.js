require('dotenv').config();
const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const Intervention = require('../models/Intervention');
const { STATUTS } = require('../constants/statuts');

const API = `http://localhost:${process.env.PORT || 5000}/api`;
const TECH_EMAIL = 'conc-tech@geoassist.test';
const PASSWORD = 'Password123';
const RAYON = 5;

const call = async (path, { method = 'GET', body, token } = {}) => {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
};

const login = async (email) => {
  const result = await call('/auth/login', { method: 'POST', body: { email, password: PASSWORD } });
  if (result.status !== 200 || !result.data.token) {
    throw new Error(`Login échoué pour ${email} : ${JSON.stringify(result.data)}`);
  }
  return result.data.token;
};

(async () => {
  try {
    const token = await login(TECH_EMAIL);
    console.log('Authentification réussie.');

    const search = await call(`/interventions/proches?rayon=${RAYON}`, { token });
    if (search.status !== 200) {
      throw new Error(
        `Recherche impossible (${search.status} : ${search.data.message}). ` +
          'Relancez dev-create-concurrence-data.js pour réinitialiser les données.'
      );
    }

    const cibles = (search.data.interventions || []).filter((i) => i.titre.startsWith('CONC'));
    if (cibles.length < 2) {
      throw new Error(`2 interventions CONC attendues, ${cibles.length} trouvée(s).`);
    }
    const [a, b] = cibles;
    console.log(`Cible A : ${a.titre} (${a.id})`);
    console.log(`Cible B : ${b.titre} (${b.id})`);

    const prendre = (id) =>
      call(`/interventions/${id}/prise-en-charge`, { method: 'PATCH', body: { rayon: RAYON }, token });

    console.log('\nLancement des deux prises en charge simultanées (même technicien)...\n');
    const results = await Promise.all([prendre(a.id), prendre(b.id)]);

    results.forEach((r, i) => {
      console.log(`Requête ${i === 0 ? 'A' : 'B'} -> ${r.status} : ${r.data.message || 'OK'}`);
    });

    const statuses = results.map((r) => r.status).sort();
    const httpOk = statuses[0] === 200 && statuses[1] === 403;

    await connectDB();
    const technicien = await User.findOne({ email: TECH_EMAIL });
    const actives = await Intervention.countDocuments({
      technicien: technicien._id,
      statut: { $in: [STATUTS.AFFECTEE, STATUTS.EN_COURS] },
    });
    console.log(`\nMissions actives en base pour ${TECH_EMAIL} : ${actives}`);

    if (httpOk && actives === 1) {
      console.log('SUCCESS : un 200, un 403, et une seule mission active en base.');
    } else {
      console.log(`ÉCHEC : statuts = [${statuses.join(', ')}], missions actives = ${actives}.`);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error('\nErreur du test :', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();