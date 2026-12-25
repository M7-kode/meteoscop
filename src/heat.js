// Chaleur ressentie par le corps. WBGT de Liljegren et al. (2008) : température du thermomètre-globe, du thermomètre mouillé
// au soleil et de l'air. C'est l'indice des normes de travail et du sport. Indice de chaleur : équation de Rothfusz (NWS).
const SIGMA = 5.6696e-8, M_AIR = 28.97, M_H2O = 18.015, CP = 1003.5, R_AIR = 8314.34 / M_AIR, PR = CP / (CP + 1.25 * R_AIR), RATIO = (CP * M_AIR) / M_H2O;
const viscosity = (tk) => { const tr = tk / 97; return (2.6693e-6 * Math.sqrt(M_AIR * tk)) / (3.617 ** 2 * (((tr - 2.9) / 0.4) * -0.034 + 1.048)); };
const conductivity = (tk) => (CP + 1.25 * R_AIR) * viscosity(tk);
const diffusivity = (tk, mb) => { const pc = (36.4 * 218) ** (1 / 3), tc = (132 * 647.3) ** (5 / 12), tcm = Math.sqrt(132 * 647.3), mm = Math.sqrt(1 / M_AIR + 1 / M_H2O); return (0.000364 * (tk / tcm) ** 2.334 * pc * tc * mm) / (mb / 1013.25) * 1e-4; };
const latent = (tk) => ((313.15 - tk) / 30) * -71100 + 2.4073e6;
export const satVap = (tk) => 1.004 * 6.1121 * Math.exp((17.502 * (tk - 273.15)) / (tk - 32.18)); // hPa
const skyEmissivity = (tk, rh) => 0.575 * (rh * satVap(tk)) ** 0.143;

/** Hauteur du soleil : cosinus de l'angle au zénith. ms : instant UTC. */
export function cosZenith(ms, lat, lon) {
  const d = ms / 86400000 + 2440587.5 - 2451545, rad = Math.PI / 180, g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d, L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), gmst = (18.697374558 + 24.06570982441908 * d) * 15 * rad;
  return Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(gmst + lon * rad - ra);
}

/** WBGT en °C. t : air °C, rh : %, wind : m/s à 10 m, sun : W/m², cz : cos zénith. */
export function wbgt(t, rh, wind, sun, cz, mb = 1010) {
  const ta = t + 273.15, h = Math.min(1, Math.max(0.01, rh / 100)), u = Math.max(0.13, wind * 0.2 ** 0.2); // vent ramené à 2 m, loi en puissance
  let s = Math.max(0, sun), fdir = 0; if (cz > 0.00873 && s > 0) { const top = 1367 * cz, sn = Math.min(s / top, 0.85); s = Math.min(s, 0.85 * top); fdir = Math.min(0.9, Math.max(0, Math.exp(3 - 1.34 * sn - 1.65 / sn))); } else cz = 0.01;
  const ea = skyEmissivity(ta, h), albSfc = 0.45;
  let tg = ta; { const D = 0.0508, eps = 0.95, alb = 0.05; for (let i = 0; i < 200; i++) { const tf = (tg + ta) / 2, rho = (mb * 100) / (R_AIR * tf), nu = 2 + 0.6 * Math.sqrt((u * rho * D) / viscosity(tf)) * PR ** 0.3333, hc = (nu * conductivity(tf)) / D; const nx = (0.5 * (ea + 1) * ta ** 4 - (hc / (eps * SIGMA)) * (tg - ta) + (s / (2 * eps * SIGMA)) * (1 - alb) * (fdir * (1 / (2 * cz) - 1) + 1 + albSfc)) ** 0.25; if (Math.abs(nx - tg) < 0.02) break; tg = 0.7 * tg + 0.3 * nx; } }
  let tw = ta - (100 - rh) / 5; { const D = 0.007, L = 0.0254, eps = 0.95, alb = 0.4, sza = Math.acos(Math.min(1, cz)), e = h * satVap(ta); for (let i = 0; i < 200; i++) { const tf = (tw + ta) / 2, mu = viscosity(tf), rho = (mb * 100) / (R_AIR * tf), re = Math.max(0.1, (u * rho * D) / mu), hc = ((0.281 * re ** 0.6 * PR ** 0.44) / D) * conductivity(tf); const rad = SIGMA * eps * (0.5 * (ea + 1) * ta ** 4 - tw ** 4) + (1 - alb) * s * ((1 - fdir) * (1 + (0.25 * D) / L) + fdir * (Math.tan(sza) / Math.PI + (0.25 * D) / L) + albSfc); const ew = satVap(tw), sc = mu / (rho * diffusivity(tf, mb)), nx = ta - (latent(tf) / RATIO) * ((ew - e) / (mb - ew)) * (PR / sc) ** 0.56 + rad / hc; if (Math.abs(nx - tw) < 0.02) break; tw = 0.7 * tw + 0.3 * nx; } }
  return 0.7 * (tw - 273.15) + 0.2 * (tg - 273.15) + 0.1 * t;
}

/** Indice de chaleur du National Weather Service, en °C, à l'ombre. */
export function heatIndex(tc, rh) {
  const T = tc * 1.8 + 32, simple = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094); if ((simple + T) / 2 < 80) return ((simple + T) / 2 - 32) / 1.8;
  let v = -42.379 + 2.04901523 * T + 10.14333127 * rh - 0.22475541 * T * rh - 0.00683783 * T * T - 0.05481717 * rh * rh + 0.00122874 * T * T * rh + 0.00085282 * T * rh * rh - 0.00000199 * T * T * rh * rh;
  if (rh < 13 && T >= 80 && T <= 112) v -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17); if (rh > 85 && T >= 80 && T <= 87) v += ((rh - 85) / 10) * ((87 - T) / 5); return (v - 32) / 1.8;
}
