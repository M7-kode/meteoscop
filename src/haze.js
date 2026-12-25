// La brume sèche de l'harmattan. La NASA mesure l'épaisseur optique des aérosols (AOD) ; les aéroports, la visibilité.
// La table « AOD → km » de chaque aéroport vient de tools/calibrate-haze.mjs : même rang des deux côtés, de novembre à mars.
export const SEASON = [11, 12, 1, 2, 3], CLEAR = 10;
/** Un réglage ne vaut qu'autour de son aéroport : emprunté au voisin, il se trompe du simple au double. Au-delà de 80 km, rien. */
export function pickHaze(stations, lat, lon, distance, max = 80) { const L = stations.filter((s) => s.fit.haze).map((s) => ({ s, km: distance(lat, lon, s.lat, s.lon) })).filter((x) => x.km <= max).sort((a, b) => a.km - b.km); return L.length ? { ...L[0].s.fit.haze, name: L[0].s.name, dist: L[0].km } : null; }
export const inSeason = (ms) => SEASON.includes(new Date(ms).getUTCMonth() + 1);
/** Visibilité estimée en km, plafonnée à 10. haze : { aod: croissant, km: décroissant }. */
export function visibility(haze, aod) { if (!haze) return CLEAR; if (!(aod >= 0)) return NaN; const { aod: A, km: K } = haze; if (aod <= A[0]) return CLEAR; for (let i = 1; i < A.length; i++) if (aod <= A[i]) return Math.min(CLEAR, K[i - 1] + ((K[i] - K[i - 1]) * (aod - A[i - 1])) / (A[i] - A[i - 1] || 1)); return K.at(-1); }
/** Moyenne des aérosols sur la journée locale qui contient l'heure k du bloc. */
export function dayAod(b, k, offset) { const local = (((new Date(b.start + k * 3600000).getUTCHours() + Math.round(offset)) % 24) + 24) % 24, a = k - local; let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(b.n, a + 24); i++) if (b.aod[i] >= 0) { s += b.aod[i]; n++; } return n >= 12 ? s / n : NaN; }
