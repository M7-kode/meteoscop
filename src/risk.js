// D'une fenêtre d'heures à un verdict. Pas de note mystérieuse : on compte les fois où une limite est dépassée.
import { realRain } from './calibration.js';
import { CLEAR, dayAod, inSeason, visibility } from './haze.js';
import { cosZenith, heatIndex, wbgt } from './heat.js';
export const GUST = 1.66; // rafale de 3 s tirée du vent moyen, à l'intérieur des terres (Harper et al., OMM TD-1555, 2010)
const HOUR = 3600000;
/** Calcule une fois la chaleur de chaque heure : bouger une limite devient instantané. */
export function derive(b, lat, lon, wanted = null) { if (b.aod && b.cal?.haze) b.vis ??= new Float32Array(b.n).fill(CLEAR); b.hi ??= new Float32Array(b.n).fill(NaN); b.wb ??= new Float32Array(b.n).fill(NaN); for (let k = 0; k < b.n; k++) { if (wanted && !wanted(k)) continue; if (b.vis) b.vis[k] = inSeason(b.start + k * HOUR) ? visibility(b.cal.haze, dayAod(b, k, lon / 15)) : CLEAR; b.hi[k] = heatIndex(b.t[k], b.rh[k]); if (b.sun[k] >= 0) b.wb[k] = wbgt(b.t[k], b.rh[k], b.wind[k], b.sun[k], cosZenith(b.start + (k + 0.5) * HOUR, lat, lon)); } return b; }
/** Mesures d'une fenêtre [i, j[ d'un bloc d'heures. */
export function measure(b, i, j) {
  const m = { rain: 0, gust: 0, wind: 0, wbgt: -99, heat: -99, cold: 99, humid: 0, t: 0, rainMax: 0, sun: 0, vis: CLEAR };
  for (let k = i; k < j; k++) { const t = b.t[k], rh = b.rh[k], v = b.wind[k], r = b.rain[k]; if (!(t > -90 && rh >= 0 && v >= 0 && r >= 0)) return null; m.rain += r; m.rainMax = Math.max(m.rainMax, r); m.wind = Math.max(m.wind, v); m.gust = Math.max(m.gust, b.gust?.[k] >= 0 ? b.gust[k] : v * GUST); m.heat = Math.max(m.heat, b.hi[k]); m.wbgt = b.wb[k] > -90 ? Math.max(m.wbgt, b.wb[k]) : NaN; m.cold = Math.min(m.cold, t); if (b.vis) m.vis = Math.min(m.vis, b.vis[k]); m.humid = Math.max(m.humid, rh); m.t += t / (j - i); m.sun += (b.sun[k] || 0) / (j - i); }
  if (b.cal) { const mm = realRain(b.cal, m.rain, j - i); m.rainMax *= m.rain > 0 ? mm / m.rain : 0; m.rain = mm; } return m;
}
export const crosses = (m, l) => (l.key === 'cold' || l.key === 'vis' ? m[l.key] <= l.value : m[l.key] >= l.value);
/** Vrai si toutes les mesures utiles à ces limites existent. Le soleil manque parfois dans les archives. */
export const usable = (m, limits) => !!m && !limits.some((l) => !l.off && Number.isNaN(m[l.key]));
export const verdict = (m, limits) => limits.filter((l) => !l.off && crosses(m, l)).map((l) => l.key);
function rng(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Résumé : part de rejeux gâchés, et intervalle à 90 % obtenu en retirant au sort des années entières (deux jours voisins se ressemblent, deux années non). */
export function summarise(cells, limits) {
  const ok = cells.filter((c) => usable(c.m, limits)), byYear = new Map(), by = Object.fromEntries(limits.map((l) => [l.key, 0])); let bad = 0;
  for (const c of ok) { c.hit = verdict(c.m, limits); const y = byYear.get(c.year) ?? [0, 0]; y[1]++; if (c.hit.length) { bad++; y[0]++; } byYear.set(c.year, y); for (const k of c.hit) by[k]++; }
  const n = ok.length, Y = [...byYear.values()], rnd = rng(7), boot = []; if (Y.length > 1) for (let b = 0; b < 2000; b++) { let s = 0, q = 0; for (let i = 0; i < Y.length; i++) { const y = Y[(rnd() * Y.length) | 0]; s += y[0]; q += y[1]; } boot.push(s / q); } boot.sort((a, b) => a - b);
  let lo = boot[100] ?? 0, hi = boot[1899] ?? 1;
  if (n) { const p = bad / n, z2 = 2.706, e = (Y.length * 15) / 4, mid = (p + z2 / (2 * e)) / (1 + z2 / e), half = (Math.sqrt(z2) / (1 + z2 / e)) * Math.sqrt((p * (1 - p)) / e + z2 / (4 * e * e)); lo = Math.min(lo, Math.max(0, mid - half)); hi = Math.max(hi, Math.min(1, mid + half)); } // Wilson à 90 %, en comptant une journée indépendante sur quatre : avec peu de cas, le tirage seul serait trop sûr de lui
  return { n, bad, years: Y.length, p: n ? bad / n : NaN, lo, hi, by: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, n ? v / n : 0])) };
}
/** « 1 fois sur 6 », plus parlant qu'un pourcentage. */
export function odds(p) { if (!(p >= 0)) return ''; if (p < 0.01) return 'presque jamais'; if (p > 0.95) return 'presque toujours'; let best = null; for (const d of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 50, 100]) { const n = Math.round(p * d); if (n < 1 || n >= d || (n > 1 && d > 10)) continue; const e = Math.abs(n / d - p) / Math.max(0.02, Math.min(p, 1 - p)) + d * 0.004 + (n > 1 ? 0.03 : 0); if (!best || e < best.e) best = { n, d, e }; } return best ? `${best.n} fois sur ${best.d}` : p > 0.5 ? 'presque toujours' : 'presque jamais'; }
/** Faut-il se protéger ? Règle coût-perte : oui quand le risque dépasse coût / perte (Murphy, 1977). */
export const protect = (p, cost, loss) => ({ yes: loss > 0 && p > cost / loss, limit: loss > 0 ? cost / loss : Infinity, without: p * loss, saving: p * loss - cost });
