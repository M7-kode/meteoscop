// À moins de 15 jours, on ne rejoue plus le passé : on compte les futurs. Trois centres météo lancent 122 prévisions légèrement différentes.
const URL_ = 'https://ensemble-api.open-meteo.com/v1/ensemble', VARS = 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,wind_gusts_10m,shortwave_radiation';
export const CENTRES = { ecmwf_ifs025: 'ECMWF, Europe', gfs025: 'NOAA, États-Unis', icon_global: 'DWD, Allemagne' };
export async function loadFutures({ lat, lon, date, signal }) {
  const next = new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10), get = async (last) => fetch(`${URL_}?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&hourly=${VARS}&models=${Object.keys(CENTRES)}&wind_speed_unit=ms&timezone=GMT&start_date=${new Date(Date.parse(date) - 86400000).toISOString().slice(0, 10)}&end_date=${last}`, { signal });
  let r = await get(next); if (r.status === 400) r = await get(date); if (!r.ok) throw new Error('ensemble ' + r.status); return members(await r.json());
}
/** Sépare la réponse en membres : une prévision complète chacun. */
export function members(json) {
  const H = json.hourly, start = Date.parse(H.time[0] + 'Z'), n = H.time.length, out = [];
  for (const k of Object.keys(H)) { if (!k.startsWith('precipitation')) continue; const tail = k.slice('precipitation'.length), col = (v) => Float32Array.from({ length: n }, (_, i) => H[v + tail]?.[i] ?? NaN); out.push({ start, n, centre: /ecmwf/.test(tail) ? 'ECMWF' : /icon/.test(tail) ? 'DWD' : 'NOAA', t: col('temperature_2m'), rh: col('relative_humidity_2m'), rain: col('precipitation'), wind: col('wind_speed_10m'), gust: col('wind_gusts_10m'), sun: col('shortwave_radiation') }); }
  return out;
}
