const STATUTS = {
  A_PRENDRE_EN_CHARGE: 'a_prendre_en_charge',
  AFFECTEE: 'affectee',
  EN_COURS: 'en_cours',
  TERMINEE: 'terminee',
};

const STATUT_VALUES = Object.values(STATUTS);

const TRANSITIONS = {
  [STATUTS.EN_COURS]: STATUTS.AFFECTEE,
  [STATUTS.TERMINEE]: STATUTS.EN_COURS,
};

module.exports = { STATUTS, STATUT_VALUES, TRANSITIONS };