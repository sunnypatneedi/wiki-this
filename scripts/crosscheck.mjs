// Step 2b as code: look up public concept names on Wikipedia and Grokipedia and write
// crosscheck.json. GET only, 1 request per second, no keys, cached per run. The agent then fills
// each entry's `verdict` (agrees | differs | missing), `note` and `prerequisites`.
// Usage: node crosscheck.mjs <out.json> <name> [name...]     (or --from names.txt, one per line)
// Names only: anything that looks like a path, URL, email or code identifier is refused.
import fs from 'node:fs';

const UA = 'wiki-this-crosscheck/1.3 (+https://github.com/sunnypatneedi/wiki-this)';
const MAX = 80;

/** A public concept name is short plain words. Paths, URLs, emails and identifiers never leave. */
export function isPublicName(n) {
  return typeof n === 'string' && n.length > 1 && n.length <= 60 && !/[\\/@:=<>{}$#`]|\.\w{2,4}$|^\.|[a-z][A-Z]|_/.test(n) && n.split(/\s+/).length <= 6;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function get(url) {
  const wait = last + 1000 - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const clip = (s) => (s || '').replace(/\s+/g, ' ').trim().slice(0, 600);

async function wikipedia(name) {
  try {
    const q = await get(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(name)}&format=json&srlimit=3`);
    const title = q?.query?.search?.[0]?.title;
    if (!title) return { status: 'missing' };
    const s = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
    return { status: 'found', title: s.title || title, url: s.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`, extract: clip(s.extract) };
  } catch (e) { return { status: 'unavailable', error: String(e.message || e) }; }
}

async function grokipedia(name, title) {
  const slug = (title || name).replace(/ /g, '_');
  try {
    const p = await get(`https://grokipedia.com/api/page-preview?slug=${encodeURIComponent(slug)}`);
    if (p && p.found === false) return { status: 'missing' };
    return { status: 'found', url: `https://grokipedia.com/page/${encodeURIComponent(slug)}`, extract: clip(p?.description || p?.summary || p?.content) };
  } catch (e) { return { status: 'unavailable', error: String(e.message || e) }; }
}

async function main() {
  const [out, ...rest] = process.argv.slice(2);
  if (!out || !rest.length) { console.error('usage: node crosscheck.mjs <out.json> <name> [name...] | --from names.txt'); process.exit(2); }
  const raw = rest[0] === '--from' ? fs.readFileSync(rest[1], 'utf8').split('\n') : rest;
  const names = [...new Set(raw.map((s) => s.trim()).filter(Boolean))];
  const refused = names.filter((n) => !isPublicName(n));
  const ok = names.filter(isPublicName).slice(0, MAX);
  const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { terms: [] };
  const cache = new Map((prev.terms || []).map((t) => [t.term, t]));
  for (const term of ok) {
    if (cache.has(term) && cache.get(term).wikipedia?.status !== 'unavailable') continue;
    const wp = await wikipedia(term);
    const gk = await grokipedia(term, wp.title);
    cache.set(term, { term, wikipedia: wp, grokipedia: gk, verdict: null, note: null, prerequisites: [] });
    console.log(`${term}: wikipedia ${wp.status}, grokipedia ${gk.status}`);
  }
  const terms = [...cache.values()];
  fs.writeFileSync(out, JSON.stringify({ checked: new Date().toISOString().slice(0, 10), refused: refused.length, terms }, null, 1) + '\n');
  const down = terms.every((t) => t.wikipedia.status === 'unavailable' && t.grokipedia.status === 'unavailable');
  console.log(`crosscheck: ${terms.length} term(s), ${refused.length} refused as non-public${down ? ', both sources unavailable (offline?)' : ''}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) main();
