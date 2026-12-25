// Ce moment de l'année a-t-il changé ? NASA POWER, valeurs quotidiennes depuis 1981 (MERRA-2).
import { getJson } from './nasa.js';
const DAY = 86400000, HALF = 15; export const CLIMATE_START = 1981;
export const dailyUrl = (lat, lon, end) => `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN&community=AG&longitude=${lon}&latitude=${lat}&start=${CLIMATE_START}0101&end=${end}&format=JSON`;
/** Pour chaque année : moyenne des nuits et des jours sur 31 jours autour de la date. Une année incomplète est écartée. */
export function seasons(P, month, day) {
  const out = [], last = +Object.keys(P.T2M_MIN).at(-1).slice(0, 4);
  for (let y = CLIMATE_START; y <= last; y++) { const c = Date.UTC(y, month - 1, day), lo = [], hi = []; for (let o = -HALF; o <= HALF; o++) { const k = new Date(c + o * DAY).toISOString().slice(0, 10).replace(/-/g, ''), a = P.T2M_MIN[k], b = P.T2M_MAX[k]; if (a > -900) lo.push(a); if (b > -900) hi.push(b); } if (lo.length < 29 || hi.length < 29) continue; const mean = (L) => L.reduce((s, x) => s + x, 0) / L.length; out.push({ year: y, night: mean(lo), day: mean(hi), nights: lo }); } return out;
}
/** Changement total sur la période (droite des moindres carrés) et marge à 90 %, élargie quand les années voisines se ressemblent. */
export function trend(X, Y) {
  const n = X.length; if (n < 10) return null; const mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n; let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (X[i] - mx) ** 2; sxy += (X[i] - mx) * (Y[i] - my); }
  const k = sxy / sxx, e = Y.map((y, i) => y - my - k * (X[i] - mx)), see = e.reduce((s, x) => s + x * x, 0); let r = 0; if (see > 1e-12) { for (let i = 1; i < n; i++) r += e[i] * e[i - 1]; r = Math.max(0, Math.min(0.8, r / see)); }
  const span = X[n - 1] - X[0], half = 1.7 * Math.sqrt(((see / (n - 2)) * (1 + r)) / (1 - r) / sxx) * span; return { change: k * span, lo: k * span - half, hi: k * span + half, clear: Math.abs(k * span) > half };
}
/** Nuits chaudes : plus chaudes que 9 nuits sur 10 de 1981 à 2000, au même moment de l'année. */
export function hotNights(L) { const base = L.filter((s) => s.year <= 2000).flatMap((s) => s.nights).sort((a, b) => a - b), limit = base[Math.floor(base.length * 0.9)]; return { limit, count: (from, to) => { const S = L.filter((s) => s.year >= from && s.year <= to), all = S.flatMap((s) => s.nights); return all.length ? (all.filter((x) => x > limit).length / all.length) * 31 : NaN; } }; }
export async function loadSeasons({ lat, lon, month, day, signal, now = Date.now() }) { const end = new Date(now - 10 * DAY); end.setUTCDate(1); /* une adresse par mois, pour que le cache serve */ return seasons((await getJson(dailyUrl(+lat.toFixed(1), +lon.toFixed(1), end.toISOString().slice(0, 10).replace(/-/g, '')), signal)).properties.parameter, month, day); }
