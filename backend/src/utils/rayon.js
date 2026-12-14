const RAYON_MIN_KM = 0.1;
const RAYON_MAX_KM = 50;

const parseRayon = (raw) => {
  const value = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return value >= RAYON_MIN_KM && value <= RAYON_MAX_KM ? value : null;
};

module.exports = { parseRayon, RAYON_MIN_KM, RAYON_MAX_KM };