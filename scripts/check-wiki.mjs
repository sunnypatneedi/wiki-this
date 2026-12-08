// Static gate for a built wiki folder. Every rule that a script can decide lives here instead
// of in SKILL.md prose. No browser and no dependencies: run it first, then shot.mjs and
// check-glossary.mjs for the rendered checks.
// Usage: node check-wiki.mjs <wiki-dir> [--json]
// Exit 0 when every rule passes; otherwise prints one line per failure as `RULE file: detail`.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { contrast, FAMILIES as FAMILY_LIST } from './lookgen-lib.mjs';

export const WAITLIST = 'https://sunnypatneedi.com/prompts?src=wiki-this#wiki-this';
export const FREE_NOTE = 'This first lesson is free. More lessons on this topic will need a paid plan, coming soon.';
export const FAMILIES = FAMILY_LIST.map((x) => x.id);
export const TYPE_SCALE = [12, 14, 16, 20, 28, 44, 64];
export const WEIGHTS = [400, 500, 600];
export const READING_STEPS = ['concept', 'example', 'try it', 'check', 'recap'];
// The only browser-storage key a page may use: the reader's last look. Filters and progress never.
const STORAGE_OK = /\b(local|session)Storage\.(get|set)Item\(\s*['"]wiki\.look['"]/g;
const GLOSSARY_ASSETS = ['map.js', 'map.css', 'dict-tokens.css', 'glossary-shell.css', 'wire.js', 'fonts/Inter-Variable.woff2'];
// Vendored bundles that are pinned by hash (PIN.json) and may talk to a served Engine host.
const VENDORED = /(^|\/)(learner-engine(-client)?|learner-runtime|connected-demo)\.m?js$|(^|\/)lesson-cli\.mjs$/;
const SKIP_DIRS = new Set(['node_modules', '.git', 'checks', 'shots']);

const SECRET_PATTERNS = [
  ['stripe-key', /\b[sr]k_(live|test)_[A-Za-z0-9]{8,}/],
  ['aws-key', /\bAKIA[0-9A-Z]{16}\b/],
  ['github-token', /\bgh[pousr]_[A-Za-z0-9]{20,}/],
  ['slack-token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['bearer', /\bBearer\s+[A-Za-z0-9._~+/-]{20,}/],
  ['assignment', /\b(api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["']?[A-Za-z0-9_\-]{12,}/i],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const walk = (dir, rel = '') => fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap((d) => {
  const r = rel ? `${rel}/${d.name}` : d.name;
  if (d.isDirectory()) return SKIP_DIRS.has(d.name) ? [] : walk(dir, r);
  return [r];
});

export const visibleText = (html) => html
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&mdash;|&#8212;|&#x2014;/gi, '—')
  .replace(/\s+/g, ' ');

const textOf = (frag) => visibleText(frag).trim();
const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')) || [])[2] ?? (tag.match(new RegExp(`\\b${name}\\s*=\\s*'([^']*)'`, 'i')) || [])[1];
const scripts = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => ({ tag: m[1], src: attr(`<x ${m[1]}>`, 'src'), body: m[2] }));

/** sRGB hex to OKLCH hue in degrees, to apply lookgen's purple band to any accent. */
export function hue(hex) {
  const lin = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const [r, g, b] = lin;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
}
const purple = (h) => h > 250 || h < 20;

export function checkLooks(looks, file = 'looks.js') {
  const out = [];
  if (!Array.isArray(looks) || looks.length < 3) return [['LOOK-SHAPE', file, 'WIKI_LOOKS needs [house, light, dark]']];
  looks.forEach((look, i) => {
    const v = look.v || {};
    if (Object.keys(look).some((k) => /seed/i.test(k))) out.push(['LOOK-SEED', file, `look ${i} stores a seed`]);
    if (!FAMILIES.includes(look.font)) out.push(['LOOK-FAMILY', file, `look ${i} font "${look.font}" is not a text-capable family`]);
    const surf = [v.paper, v.panel, v.raise, v.sel];
    for (const k of ['ink', 'body', 'mute']) {
      const worst = Math.min(...surf.map((s) => contrast(v[k], s)));
      if (!(worst >= 7)) out.push(['LOOK-AAA', file, `look ${i} ${k} is ${worst.toFixed(2)}:1 on its worst surface (needs 7)`]);
    }
    const line = Math.min(...surf.slice(0, 3).map((s) => contrast(v.line, s)));
    if (!(line >= 3)) out.push(['LOOK-LINE', file, `look ${i} control border is ${line.toFixed(2)}:1 (needs 3)`]);
    // Look 0 is the fixed house palette; generated looks keep the accent out of the purple band.
    if (i > 0 && purple(hue(v.acc))) out.push(['LOOK-PURPLE', file, `look ${i} accent ${v.acc} hue ${hue(v.acc).toFixed(0)} is in the purple band`]);
    if ((i === 1 && look.dark) || (i === 2 && !look.dark)) out.push(['LOOK-ORDER', file, `look ${i} should be ${i === 1 ? 'light' : 'dark'}`]);
  });
  return out;
}

function checkLesson(rel, html) {
  const out = [];
  const intro = html.match(/<p\b[^>]*class="[^"]*\blbl\b[^"]*"[^>]*>([\s\S]*?)<\/p>\s*<p\b([^>]*)>([\s\S]*?)<\/p>\s*<h1\b/i);
  if (!intro) out.push(['LESSON-HEADER', rel, 'expected <p class="lbl"> then <p class="lesson-note lesson-free"> immediately before <h1>']);
  else {
    const label = textOf(intro[1]);
    const connected = /connected-demo\.js/.test(html);
    if (!(connected ? /^Free lesson · \S/ : /^Free lesson · about \d+ minutes?$/).test(label)) out.push(['LESSON-LABEL', rel, `label "${label}" should read "Free lesson · about N minutes"`]);
    if (!/\blesson-note\b/.test(intro[2]) || !/\blesson-free\b/.test(intro[2])) out.push(['LESSON-HEADER', rel, 'free note needs class "lesson-note lesson-free"']);
    if (textOf(intro[3]) !== FREE_NOTE) out.push(['LESSON-NOTE', rel, `free note must read exactly: ${FREE_NOTE}`]);
  }
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const wl = links.filter((m) => attr(`<a ${m[1]}>`, 'href') === WAITLIST);
  if (wl.length !== 1 || textOf(wl[0][2]) !== 'Join the list') out.push(['LESSON-FOOTER', rel, `needs exactly one "Join the list" link to ${WAITLIST}`]);
  else {
    const after = html.slice(html.lastIndexOf(wl[0][0]));
    if (/<a\b/i.test(after.slice(wl[0][0].length))) out.push(['LESSON-FOOTER', rel, 'the waitlist link must be the last link on the page']);
    const before = textOf(html.slice(Math.max(0, html.lastIndexOf(wl[0][0]) - 200), html.lastIndexOf(wl[0][0])));
    if (!/Want a full course on this\?$/.test(before)) out.push(['LESSON-FOOTER', rel, 'footer must read "Want a full course on this? Join the list"']);
  }
  const s = scripts(html).map((x) => x.src || '');
  const idx = (re) => s.findIndex((x) => re.test(x));
  const [p, r, a] = [idx(/learning-pack[^/]*\.js$|pack[^/]*\.js$/), idx(/learner-runtime\.js$/), idx(/wiki-adapter\.js$/)];
  if (!/connected-demo\.js/.test(html)) {
    if (r < 0 || a < 0 || p < 0) out.push(['LESSON-SCRIPTS', rel, 'load a classic-script pack, learner-runtime.js, then wiki-adapter.js']);
    else if (!(p < r && r < a)) out.push(['LESSON-SCRIPTS', rel, 'script order must be pack → learner-runtime.js → wiki-adapter.js']);
    if (scripts(html).some((x) => /type\s*=\s*["']?module/i.test(x.tag))) out.push(['LESSON-FILE-URL', rel, 'module scripts break file://; use classic scripts']);
    const fb = html.match(/<section\b[^>]*id="lesson-fallback"[\s\S]*?(?=<\/main>|<footer\b)/i);
    const steps = fb ? [...fb[0].matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((h) => textOf(h[1]).replace(/^\d+\.\s*/, '').toLowerCase()) : [];
    if (steps.join('|') !== READING_STEPS.join('|')) out.push(['LESSON-FALLBACK', rel, `#lesson-fallback needs five h2 steps: ${READING_STEPS.join(', ')} (found: ${steps.join(', ') || 'none'})`]);
  }
  return out;
}

function checkGlossary(rel, html, dir) {
  const out = [];
  if (!/<html\b[^>]*data-page="glossary"/i.test(html)) out.push(['GLOSSARY-PAGE', rel, 'set data-page="glossary" on <html>']);
  if (!/id="terms"/.test(html)) out.push(['GLOSSARY-LIST', rel, 'needs the #terms A to Z list (no-JS and no-WebGL path)']);
  if (!/id="graph"/.test(html)) out.push(['GLOSSARY-MAP', rel, 'needs the #graph.ge-stage map']);
  const s = scripts(html).map((x) => x.src || '');
  const d = s.findIndex((x) => /(^|\/)data[^/]*\.js$/.test(x)), w = s.findIndex((x) => /wire\.js$/.test(x)), m = s.findIndex((x) => /(^|\/)map\.js$/.test(x));
  if (d < 0 || w < 0 || m < 0 || !(d < w && w < m)) out.push(['GLOSSARY-ORDER', rel, 'load order must be data → wire.js → map.js']);
  const mapSrc = s[m];
  if (mapSrc) {
    const base = path.dirname(path.join(dir, path.dirname(rel), mapSrc));
    for (const f of GLOSSARY_ASSETS) if (!fs.existsSync(path.join(base, f))) out.push(['GLOSSARY-ASSETS', rel, `pinned asset missing next to map.js: ${f}`]);
  }
  return out;
}

export function checkData(WIKI, file) {
  const out = [];
  if (!WIKI || !Array.isArray(WIKI.sources) || !WIKI.sources.length) return [['DATA-SOURCES', file, 'WIKI.sources must list every source']];
  const src = new Set(WIKI.sources.map((s) => s.id));
  const secs = new Set((WIKI.sections || []).map((s) => s.id));
  const arts = new Set(Object.keys(WIKI.articles || {}));
  for (const [id, t] of Object.entries(WIKI.byId || {})) {
    if (t.id !== id) out.push(['DATA-TERM', file, `byId key ${id} has id ${t.id}`]);
    for (const k of ['name', 'sec']) if (!t[k]) out.push(['DATA-TERM', file, `${id} is missing ${k}`]);
    if (secs.size && !secs.has(t.sec)) out.push(['DATA-TERM', file, `${id} section ${t.sec} is not in WIKI.sections`]);
    if (!Array.isArray(t.src) || !t.src.length) out.push(['DATA-TERM', file, `${id} needs src[]`]);
    for (const s of t.src || []) {
      if (!src.has(s)) out.push(['DATA-TERM', file, `${id} cites unknown source ${s}`]);
      if (!t.defs || !t.defs[s]) out.push(['DATA-DEFS', file, `${id} needs a definition per source (defs.${s})`]);
    }
    // A merged term is a decision, so it must be stated: `same: true` says every source means
    // the same thing. Unrelated meanings of one word become separate terms instead.
    if ((t.src || []).length > 1 && t.same !== true) out.push(['DATA-MERGE', file, `${id} merges ${t.src.join(' + ')}: set same: true only if every source means the same thing; otherwise split it into one term per meaning`]);
    for (const r of t.related || []) if (!WIKI.byId[r]) out.push(['DATA-EDGE', file, `${id} relates to unknown term ${r}`]);
    for (const u of t.used || []) if (arts.size && !arts.has(u)) out.push(['DATA-EDGE', file, `${id} is used in unknown article ${u}`]);
  }
  return out;
}

export function checkWiki(dir) {
  const fails = [];
  const files = walk(dir);
  const html = files.filter((f) => f.endsWith('.html'));
  if (!html.length) fails.push(['PAGES', dir, 'no HTML pages found']);
  const own = (f) => !VENDORED.test(f);

  for (const rel of files) {
    if (!/\.(html|js|mjs|json|css|md|txt|csv)$/i.test(rel)) continue;
    const text = fs.readFileSync(path.join(dir, rel), 'utf8');
    for (const [name, re] of SECRET_PATTERNS) if (re.test(text)) fails.push(['PRIVACY-SECRET', rel, `looks like a ${name}`]);
    const emails = (text.match(EMAIL) || []).filter((e) => !/@(example\.(com|org|net)|[0-9.]+x?\.(png|jpg|webp|svg|js|css))$/i.test(e));
    if (emails.length) fails.push(['PRIVACY-EMAIL', rel, `email address in output: ${emails[0].replace(/^(.).*@/, '$1…@')}`]);
    if (own(rel) && /\.(m?js|html)$/.test(rel) && /\b(localStorage|sessionStorage|indexedDB)\b/.test(text.replace(STORAGE_OK, '').replace(/\/\/.*$/gm, ''))) fails.push(['NO-STORAGE', rel, 'filter and progress live in the URL or tab memory, never browser storage']);
    if (rel.endsWith('.css')) {
      for (const m of text.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/g)) if (!TYPE_SCALE.includes(+m[1])) fails.push(['TYPE-SCALE', rel, `font-size ${m[1]}px is off the 12/14/16/20/28/44/64 scale`]);
      for (const m of text.replace(/@font-face\s*\{[^}]*\}/g, '').matchAll(/font-weight\s*:\s*(\d{3})/g)) if (!WEIGHTS.includes(+m[1])) fails.push(['TYPE-WEIGHT', rel, `font-weight ${m[1]} (use 400/500/600)`]);
      if (/@import\s+url\(\s*["']?https?:|url\(\s*["']?https?:/i.test(text)) fails.push(['NO-NETWORK', rel, 'remote CSS resource; ship it locally']);
    }
  }

  for (const rel of html) {
    const page = fs.readFileSync(path.join(dir, rel), 'utf8');
    const vis = visibleText(page) + ' ' + textOf((page.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    if (/https?:\/\//i.test(vis)) fails.push(['NO-BARE-URL', rel, `visible URL text: "${vis.match(/\S*https?:\/\/\S*/i)[0].slice(0, 60)}"; cite as a named link`]);
    const emoji = vis.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]/u);
    if (emoji) fails.push(['NO-EMOJI', rel, `emoji or sparkle in visible text: ${emoji[0]}`]);
    if (/—/.test(vis)) fails.push(['NO-EM-DASH', rel, 'em dash in visible text (use " · " in titles, commas or periods in prose)']);
    for (const m of page.matchAll(/<a\b([^>]*)>/gi)) {
      const t = `<a ${m[1]}>`, href = attr(t, 'href') || '';
      if (/^\s*javascript:/i.test(href)) fails.push(['DEAD-CONTROL', rel, 'javascript: link']);
      if (/^https?:/i.test(href) && attr(t, 'target') === '_blank' && !/noopener/.test(attr(t, 'rel') || '')) fails.push(['EXT-LINK', rel, `${href.slice(0, 50)} opens a tab without rel="noopener noreferrer"`]);
    }
    for (const s of scripts(page)) {
      if (s.src && /^(https?:)?\/\//i.test(s.src)) fails.push(['NO-NETWORK', rel, `remote script ${s.src}`]);
      if (!s.src && /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/.test(s.body)) fails.push(['NO-NETWORK', rel, 'inline script makes a network call']);
      if (!s.src && /\b(localStorage|sessionStorage|indexedDB)\b/.test(s.body.replace(STORAGE_OK, ''))) fails.push(['NO-STORAGE', rel, 'inline script uses browser storage']);
    }
    for (const m of page.matchAll(/<link\b([^>]*)>/gi)) if (/^(https?:)?\/\//i.test(attr(`<l ${m[1]}>`, 'href') || '')) fails.push(['NO-NETWORK', rel, `remote stylesheet or font ${attr(`<l ${m[1]}>`, 'href')}`]);
    if (/\bclass="[^"]*\blesson-page\b|id="lesson-player"/.test(page)) fails.push(...checkLesson(rel, page));
    if (/data-page="glossary"|id="terms"/.test(page)) fails.push(...checkGlossary(rel, page, dir));
  }

  for (const rel of files.filter((f) => /(^|\/)looks\.js$/.test(f))) {
    const sb = { window: {} };
    try { vm.runInNewContext(fs.readFileSync(path.join(dir, rel), 'utf8'), sb); fails.push(...checkLooks(sb.window.WIKI_LOOKS, rel)); } catch (e) { fails.push(['LOOK-SHAPE', rel, `does not run: ${e.message}`]); }
  }
  for (const rel of files.filter((f) => /(^|\/)data\.js$/.test(f))) {
    const sb = { window: {} };
    try { vm.runInNewContext(fs.readFileSync(path.join(dir, rel), 'utf8'), sb); if (sb.window.WIKI) fails.push(...checkData(sb.window.WIKI, rel)); } catch (e) { fails.push(['DATA-SOURCES', rel, `does not run: ${e.message}`]); }
  }
  for (const rel of files.filter((f) => /(^|\/)crosscheck\.json$/.test(f))) {
    try {
      const cc = JSON.parse(fs.readFileSync(path.join(dir, rel), 'utf8'));
      const rows = Array.isArray(cc) ? cc : cc.terms || Object.values(cc);
      for (const r of rows) {
        if (typeof r !== 'object' || !r) { fails.push(['CROSSCHECK', rel, 'each entry must be an object']); break; }
        const blob = JSON.stringify(r);
        if (/(^|[^a-z])(\/home\/|\/Users\/|[A-Z]:\\\\)/.test(blob)) fails.push(['CROSSCHECK', rel, 'a local path reached the cross-check record']);
      }
    } catch (e) { fails.push(['CROSSCHECK', rel, `invalid JSON: ${e.message}`]); }
  }
  return fails;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node check-wiki.mjs <wiki-dir> [--json]'); process.exit(2); }
  const fails = checkWiki(path.resolve(dir));
  if (process.argv.includes('--json')) console.log(JSON.stringify({ pass: !fails.length, fails: fails.map(([rule, file, detail]) => ({ rule, file, detail })) }, null, 1));
  else { for (const [r, f, d] of fails) console.log(`${r} ${f}: ${d}`); console.log(fails.length ? `check-wiki: ${fails.length} failure(s)` : 'check-wiki: pass'); }
  process.exit(fails.length ? 1 : 0);
}
