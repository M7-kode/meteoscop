// NASA POWER étale la pluie : elle « bruine » presque chaque jour sous les tropiques, là où une averse tombe puis s'arrête.
// Correction par quantiles : le total brut d'une fenêtre est remplacé par le total de même rang dans la réalité observée.
// La table dépend de la durée de l'événement. Elle vient de tools/calibrate.mjs, qui compare la NASA aux relevés d'aéroports.
import { pickHaze } from './haze.js';
const RAD = Math.PI / 180;
export function distance(a, b, c, d) { const x = Math.sin(((c - a) * RAD) / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(((d - b) * RAD) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }
/** Choisit la correction : l'aéroport à moins de 80 km, sinon la moyenne des aéroports à moins de 900 km, sinon la moyenne générale, signalée comme telle. */
export function pick(stations, lat, lon) { const c = pickBase(stations, lat, lon); return c && { ...c, haze: pickHaze(stations, lat, lon, distance) }; }
function pickBase(stations, lat, lon) {
  const near = stations.map((s) => ({ s, km: distance(lat, lon, s.lat, s.lon) })).sort((a, b) => a.km - b.km); if (!near.length) return null; if (near[0].km <= 80) return { level: 'station', name: near[0].s.name, km: near[0].km, ...near[0].s.fit };
  let set = near.filter((x) => x.km <= 900).map((x) => ({ fit: x.s.fit, w: 1 / Math.max(50, x.km) })); const level = set.length ? 'region' : 'far', warm = (v) => Math.abs(v) < 30; if (!set.length) set = near.filter((x) => warm(x.s.lat) === warm(lat)).map((x) => ({ fit: x.s.fit, w: 1 })); if (!set.length) return null;
  const sum = set.reduce((q, x) => q + x.w, 0), many = (f) => f(set[0].fit).map((_, i) => set.reduce((q, x) => q + f(x.fit)[i] * x.w, 0) / sum), rain = Object.fromEntries(Object.keys(set[0].fit.rain).map((d) => [d, { raw: many((f) => f.rain[d].raw), mm: many((f) => f.rain[d].mm) }]));
  return { level, count: set.length, name: near[0].s.name, km: near[0].km, rain, ...(level === 'far' ? { dT: Array(8).fill(0), dRH: Array(8).fill(0), windA: Array(8).fill(0), windB: Array(8).fill(1) } : { dT: many((f) => f.dT), dRH: many((f) => f.dRH), windA: many((f) => f.windA), windB: many((f) => f.windB) }) };
}
const read = ({ raw, mm }, x) => { if (x <= raw[0]) return 0; for (let i = 1; i < raw.length; i++) if (x <= raw[i]) return mm[i - 1] + ((mm[i] - mm[i - 1]) * (x - raw[i - 1])) / (raw[i] - raw[i - 1] || 1); return (mm.at(-1) * x) / raw.at(-1); };
/** Total de pluie corrigé pour une fenêtre de `hours` heures. */
export function realRain(cal, raw, hours) { if (!cal) return raw; const D = Object.keys(cal.rain).map(Number).sort((a, b) => a - b); if (hours <= D[0]) return read(cal.rain[D[0]], raw); for (let i = 1; i < D.length; i++) if (hours <= D[i]) { const k = (hours - D[i - 1]) / (D[i] - D[i - 1]); return read(cal.rain[D[i - 1]], raw * (D[i - 1] / hours)) * (1 - k) + read(cal.rain[D[i]], raw * (D[i] / hours)) * k; } return read(cal.rain[D.at(-1)], raw); }
/** Corrige température, humidité et vent, heure par heure. La pluie se corrige à la fin, sur la fenêtre entière. */
export function calibrate(b, c) { b.cal = c; if (!c) return b; for (let i = 0; i < b.n; i++) { const q = (new Date(b.start + i * 3600000).getUTCHours() / 3) | 0; b.t[i] += c.dT[q]; b.rh[i] = Math.min(100, Math.max(3, b.rh[i] + c.dRH[q])); b.wind[i] = Math.max(0, c.windA[q] + c.windB[q] * b.wind[i]); } return b; }
