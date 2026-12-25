// Prépare dist/ : les fichiers du site et un service worker daté par leur contenu.
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), dist = `${root}dist/`; rmSync(dist, { recursive: true, force: true });
for (const f of ['index.html', 'style.css', 'manifest.webmanifest', 'src', 'data', 'polices', 'icones']) cpSync(root + f, dist + f, { recursive: true });
const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => `${e.parentPath}/${e.name}`.replace(/\/+/g, '/').slice(dist.length)).sort(), h = createHash('sha256'); for (const f of files) h.update(f).update(readFileSync(dist + f));
writeFileSync(`${dist}sw.js`, readFileSync(`${root}sw.js`, 'utf8').replace('__VERSION__', h.digest('hex').slice(0, 10)).replace('__FILES__', JSON.stringify(['./', ...files.filter((f) => !/LICENCE|index\.html/.test(f))]))); console.log(`dist/ prêt, ${files.length + 1} fichiers`);
