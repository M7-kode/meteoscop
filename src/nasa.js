// Les données : NASA POWER (MERRA-2 pour la météo, CERES pour le soleil), heure par heure depuis 2001. Aucun serveur entre les deux.
import { calibrate } from './calibration.js'; import { inSeason } from './haze.js';
const API = 'https://power.larc.nasa.gov/api/temporal/hourly/point', DAY = 86400000, HOUR = 3600000;
export const FIRST_YEAR = 2001, SPREAD = 7;
const ymd = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
export const urlFor = (lat, lon, a, b, aod = false) => `${API}?parameters=T2M,RH2M,WS10M,PRECTOTCORR,ALLSKY_SFC_SW_DWN${aod ? ',AOD_55' : ''}&community=AG&longitude=${lon}&latitude=${lat}&start=${ymd(a)}&end=${ymd(b)}&format=JSON&time-standard=UTC`;
/** Transforme une réponse de l'API en colonnes d'heures qui se suivent. Une valeur absente devient NaN, jamais un chiffre inventé. */
export function parse(json, start) {
  const P = json.properties.parameter, keys = Object.keys(P.T2M), n = keys.length, col = (k, f) => Float32Array.from(keys, (q) => { const v = P[k]?.[q]; return v == null || v < -900 ? NaN : f(v); });
  return { start, n, t: col('T2M', (v) => v), rh: col('RH2M', (v) => v), wind: col('WS10M', (v) => v), rain: col('PRECTOTCORR', (v) => Math.max(0, v)), sun: col('ALLSKY_SFC_SW_DWN', (v) => v / 0.0036), ...(P.AOD_55 && { aod: col('AOD_55', (v) => v) }) }; // MJ/h → W/m²
}
export async function getJson(url, signal) {
  const key = 'meteoscope-nasa-1', store = globalThis.caches ? await caches.open(key).catch(() => null) : null, hit = store && (await store.match(url)); if (hit) return hit.json();
  for (let i = 0; ; i++) { try { const r = await fetch(url, { signal }); if (r.ok) { if (store) await store.put(url, r.clone()).catch(() => {}); return r.json(); } if (r.status < 500 && r.status !== 429) throw Object.assign(new Error('nasa ' + r.status), { fatal: true }); throw new Error('nasa ' + r.status); } catch (e) { if (e.name === 'AbortError' || e.fatal || i >= 3) throw e; await new Promise((s) => setTimeout(s, 700 * 2 ** i)); } }
}
/** Années où la fenêtre entière est couverte, soleil compris (il arrive environ 3 mois après). */
export function yearsFor(month, day, now = Date.now()) { const out = []; for (let y = FIRST_YEAR; y <= new Date(now).getUTCFullYear(); y++) { const c = Date.UTC(y, month - 1, day); if (c - (SPREAD + 2) * DAY >= Date.UTC(FIRST_YEAR, 0, 1) && c + (SPREAD + 2) * DAY <= now - 120 * DAY) out.push(y); } return out; }
/** Charge le même moment de l'année dans toutes les années. onYear est appelé au fil de l'eau. */
export async function loadReplays({ lat, lon, month, day, cal, signal, onYear }) {
  const la = +lat.toFixed(1), lo = +lon.toFixed(1), years = yearsFor(month, day), out = [], queue = [...years]; let failed = 0;
  const work = async () => { while (queue.length) { const year = queue.shift(), centre = Date.UTC(year, month - 1, day), a = centre - (SPREAD + 2) * DAY; try { const b = { year, centre, ...parse(await getJson(urlFor(la, lo, a, centre + (SPREAD + 2) * DAY, !!cal?.haze && (inSeason(a) || inSeason(centre + (SPREAD + 2) * DAY))), signal), a) }; calibrate(b, cal); out.push(b); onYear?.(b, out.length, years.length); } catch (e) { if (e.name === 'AbortError') throw e; failed++; } } };
  await Promise.all(Array.from({ length: 6 }, work)); out.sort((a, b) => a.year - b.year); return { blocks: out, failed, lat: la, lon: lo };
}
/** Un seul jour récent. Jamais mis en cache : une valeur absente aujourd'hui sera peut-être publiée demain. */
export async function loadDay({ lat, lon, dateMs, cal, haze, signal }) { const a = dateMs - 2 * DAY, z = Math.min(dateMs + 2 * DAY, Date.now()), r = await fetch(urlFor(+lat.toFixed(1), +lon.toFixed(1), a, z, !!haze && !!cal?.haze && inSeason(dateMs)), { signal, cache: 'no-store' }); if (!r.ok) throw new Error('nasa ' + r.status); return calibrate(parse(await r.json(), a), cal); }
/** Des années entières, pour chercher la meilleure date. */
export async function loadFullYears({ lat, lon, years, cal, signal, onYear, haze = false }) {
  const la = +lat.toFixed(1), lo = +lon.toFixed(1), out = [], queue = [...years]; const work = async () => { while (queue.length) { const y = queue.shift(), a = Date.UTC(y, 0, 1); const b = { year: y, ...parse(await getJson(urlFor(la, lo, a, Date.UTC(y, 11, 31), haze), signal), a) }; calibrate(b, cal); out.push(b); onYear?.(out.length, years.length); } };
  await Promise.all([work(), work(), work()]); return out;
}
/** Les heures [début, fin[ d'un jour local. offset : décalage horaire en heures. */
export function slice(b, dayMs, startHour, hours, offset) { const i = Math.round((dayMs + (startHour - offset) * HOUR - b.start) / HOUR); return i < 0 || i + hours > b.n ? null : [i, i + hours]; }
