
require('dotenv').config();

const API = `http://localhost:${process.env.PORT || 5000}/api`;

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

  return {
    status: response.status,
    data,
  };
};

const login = async (email) => {
  const result = await call('/auth/login', {
    method: 'POST',
    body: {
      email,
      password: 'Password123',
    },
  });

  if (result.status !== 200 || !result.data.token) {
    throw new Error(`Login échoué pour ${email}: ${JSON.stringify(result.data)}`);
  }

  return result.data.token;
};

(async () => {
  try {
    const [token1, token4] = await Promise.all([
      login('tech1@geoassist.test'),
      login('tech4@geoassist.test'),
    ]);

    console.log('Authentification réussie.');

    // 2. Récupération des interventions proches
    const result = await call('/interventions/proches?rayon=5', {
      token: token1,
    });

    console.log(
      'API Response:',
      JSON.stringify(result.data, null, 2)
    );

    if (result.status !== 200) {
      throw new Error('Impossible de récupérer les interventions proches.');
    }

    const target = result.data.interventions?.[0];

    if (!target) {
      throw new Error('Aucune intervention disponible pour le test.');
    }

    const targetId = target._id || target.id;

    if (!targetId) {
      throw new Error('ID de l’intervention introuvable.');
    }

    console.log(`Intervention cible : ${target.titre}`);
    console.log(`ID : ${targetId}`);

    console.log('\nLancement des deux requêtes simultanées...\n');

    const results = await Promise.all([
      call(`/interventions/${targetId}/prise-en-charge`, {
        method: 'PATCH',
        body: { rayon: 5 },
        token: token1,
      }),

      call(`/interventions/${targetId}/prise-en-charge`, {
        method: 'PATCH',
        body: { rayon: 5 },
        token: token4,
      }),
    ]);

    // 4. Affichage des résultats
    results.forEach((result, index) => {
      const technician = index === 0 ? 'tech1' : 'tech4';

      console.log(
        `${technician} -> ${result.status} : ${
          result.data.message || 'OK'
        }`
      );
    });

    const successCount = results.filter(
      (result) => result.status >= 200 && result.status < 300
    ).length;

    console.log('\nRésultat du test :');

    if (successCount === 1) {
      console.log('SUCCESS : Une seule requête a réussi.');
    } else {
      console.log(
        `ÉCHEC : ${successCount} requête(s) ont réussi.`
      );
    }
  } catch (error) {
    console.error('\nErreur du test :', error.message);
    process.exitCode = 1;
  }
})();
