// Le carnet de vérité : ce que MétéoScope avait annoncé, ce qui s'est passé, et le compte des deux. Gardé sur l'appareil, envoyé nulle part.
const DAY = 86400000, KEY = 'meteoscope-carnet-1', MAX = 200;
const num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
/** Une page est valable si rien n'y manque : un stockage abîmé ne doit pas casser le carnet. */
export const valid = (e) => !!e && typeof e.id === 'string' && typeof e.act === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.date) && num(e.from, 0, 23) && num(e.to, 0, 23) && num(e.p, 0, 1) && num(e.saved, 0, 1e14) && !!e.place && typeof e.place.name === 'string' && num(e.place.lat, -90, 90) && num(e.place.lon, -180, 180) && Array.isArray(e.limits) && [null, 'ok', 'bad'].includes(e.truth);
export function read(store) { try { const L = JSON.parse(store.getItem(KEY) ?? '[]'); return Array.isArray(L) ? L.filter(valid) : []; } catch { return []; } }
export function write(store, L) { try { store.setItem(KEY, JSON.stringify(L.slice(0, MAX))); return true; } catch { return false; } }
export const idOf = (e) => [e.act, e.date, e.from, e.to, e.place.lat.toFixed(2), e.place.lon.toFixed(2)].join('|');
/** Début et fin en heure universelle. offset : décalage du lieu, en heures. */
export function span(e, offset) { const h = e.to > e.from ? e.to - e.from : e.to + 24 - e.from, a = Date.parse(e.date) + (e.from - offset) * 3600000; return [a, a + h * 3600000]; }
/** Ajoute une page. Avant l'événement, une estimation plus fraîche remplace l'ancienne ; une fois commencé, on ne réécrit plus l'histoire. */
export function add(L, e, start) { const id = idOf(e), old = L.find((x) => x.id === id), late = e.saved >= start; if (old && late) return { list: L, state: 'kept' }; const page = { ...e, id, late, truth: old?.truth ?? null }; return { list: [page, ...L.filter((x) => x.id !== id)].slice(0, MAX), state: old ? 'updated' : 'added' }; }
/** Le compte : seules comptent les pages écrites avant l'événement et auxquelles tu as répondu. */
export function score(L) {
  const S = L.filter((e) => e.truth && !e.late), n = S.length, expected = S.reduce((s, e) => s + e.p, 0), bad = S.filter((e) => e.truth === 'bad').length, sd = Math.sqrt(S.reduce((s, e) => s + e.p * (1 - e.p), 0));
  return { n, expected, bad, verdict: n < 10 ? 'peu' : Math.abs(bad - expected) <= Math.max(1, 1.645 * sd) ? 'juste' : bad > expected ? 'optimiste' : 'pessimiste' };
}
/** Un rappel pour l'agenda, le lendemain : le site n'a pas de serveur, il ne peut pas t'écrire. */
export function reminder(e, title, url) { const d = (ms) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, ''), t = Date.parse(e.date) + (e.to > e.from ? 1 : 2) * DAY, x = (s) => s.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, ' '); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MeteoScope//Carnet//FR', 'BEGIN:VEVENT', `UID:${e.id.replace(/[^\w.-]/g, '-')}@meteoscope`, `DTSTAMP:${new Date(e.saved).toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d(t)}`, `DTEND;VALUE=DATE:${d(t + DAY)}`, `SUMMARY:${x(title)}`, `DESCRIPTION:${x(url)}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'); }
