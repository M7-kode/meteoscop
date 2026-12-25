// La vraie photo satellite d'un jour, au-dessus d'un lieu : NASA Worldview Snapshots (imagerie GIBS), sans clé.
const API = 'https://wvs.earthdata.nasa.gov/api/v1/snapshot', SPAN = 5;
const TERRA = { layer: 'MODIS_Terra_CorrectedReflectance_TrueColor', name: 'Terra', hour: '10\u00a0h\u00a030' }, AQUA = { layer: 'MODIS_Aqua_CorrectedReflectance_TrueColor', name: 'Aqua', hour: '13\u00a0h\u00a030' }, SNPP = { layer: 'VIIRS_SNPP_CorrectedReflectance_TrueColor', name: 'Suomi NPP', hour: '13\u00a0h\u00a030' }, NOAA20 = { layer: 'VIIRS_NOAA20_CorrectedReflectance_TrueColor', name: 'NOAA-20', hour: '13\u00a0h\u00a030' };
/** Satellites à essayer pour une date : le second ne sert qu'à boucher les trous du premier. */
export function satellites(ms) { const d = new Date(ms).toISOString().slice(0, 10); return d >= '2018-01-06' ? [NOAA20, SNPP] : d >= '2015-11-25' ? [SNPP, TERRA] : d >= '2002-07-05' ? [AQUA, TERRA] : [TERRA]; }
/** Cadre carré au sol, donc plus large en degrés quand on s'éloigne de l'équateur. */
export function frame(lat, lon) { const h = SPAN / 2, w = Math.min(20, h / Math.max(0.1, Math.cos((lat * Math.PI) / 180))), la = Math.max(-90 + h, Math.min(90 - h, lat)), lo = Math.max(-180 + w, Math.min(180 - w, lon)); return { s: la - h, n: la + h, w: lo - w, e: lo + w, x: (lon - lo + w) / (2 * w), y: (la + h - lat) / (2 * h) }; }
export const photoUrl = (layer, ms, f, size, format = 'image/jpeg') => `${API}?REQUEST=GetSnapshot&TIME=${new Date(ms).toISOString().slice(0, 10)}&BBOX=${[f.s, f.w, f.n, f.e].map((x) => x.toFixed(3)).join(',')}&CRS=EPSG:4326&LAYERS=${layer}&FORMAT=${format}&WIDTH=${size}&HEIGHT=${size}`;
const dark = (p, i) => p[i] + p[i + 1] + p[i + 2] <= 24;
/** Pixels à remplacer : le vide, plus 5 pixels de chaque côté, où la compression a sali le bord. */
function holes(p) { const n = p.length / 4, m = new Uint8Array(n); let run = 0; const wide = (k) => { for (let q = Math.max(0, k - 5); q <= Math.min(n - 1, k + 5); q++) m[q] = 1; }; for (let k = 0; k < n; k++) { if (!dark(p, k * 4)) { run = 0; continue; } m[k] = 1; if (++run === 12) for (let q = k - 11; q < k; q++) wide(q); if (run >= 12) wide(k); } return m; }
/** Bouche les zones noires (non survolées) de a avec celles de b. Renvoie la part encore vide. */
export function fill(a, b) { const m = holes(a), h = b && holes(b); let empty = 0; for (let k = 0; k < m.length; k++) { const i = k * 4; if (m[k] && b && !h[k]) { a[i] = b[i]; a[i + 1] = b[i + 1]; a[i + 2] = b[i + 2]; } else if (dark(a, i)) empty++; } return empty / m.length; }
async function bitmap(url, signal) { const r = await fetch(url, { signal }); if (!r.ok || !/^image/.test(r.headers.get('content-type') ?? '')) throw new Error('photo ' + r.status); return createImageBitmap(await r.blob()); }
/** Dessine la photo du jour dans le canvas. Renvoie les satellites utilisés et la part sans image. */
export async function drawPhoto(canvas, { lat, lon, ms, signal }) {
  const size = canvas.width, f = frame(lat, lon), L = satellites(ms), tmp = new OffscreenCanvas(size, size), g = tmp.getContext('2d', { willReadFrequently: true }), pixels = async (s) => { const b = await bitmap(photoUrl(s.layer, ms, f, size), signal); g.drawImage(b, 0, 0, size, size); return g.getImageData(0, 0, size, size); };
  const coast = bitmap(photoUrl('Coastlines_15m', ms, f, size, 'image/png'), signal).catch(() => null), used = []; let img = null, empty = 1;
  for (const s of L) { let next; try { next = await pixels(s); } catch (e) { if (e.name === 'AbortError') throw e; continue; } const before = empty; if (img) empty = fill(img.data, next.data); else { img = next; empty = fill(img.data, null); } if (before - empty > 0.005) used.push(s); if (empty < 0.01) break; }
  if (!img) throw new Error('photo'); const line = await coast; if (signal?.aborted) throw new DOMException('', 'AbortError'); const c = canvas.getContext('2d'); c.putImageData(img, 0, 0); if (line) c.drawImage(line, 0, 0, size, size); return { used, empty, frame: f };
}
