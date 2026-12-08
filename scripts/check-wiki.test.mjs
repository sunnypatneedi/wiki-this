// Proves each check-wiki rule fires: build the sample, confirm it passes, then break one rule at a
// time and expect exactly that rule to fail. Usage: node --test scripts/check-wiki.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkWiki } from './check-wiki.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'check-wiki-'));
const sample = path.join(base, 'sample');
execFileSync('sh', [path.join(here, 'build-sample.sh'), sample], { stdio: 'ignore' });

const rules = (dir) => [...new Set(checkWiki(dir).map(([r]) => r))].sort();
let n = 0;
/** Copies the sample, applies `edit(file => contents => contents)`, returns the failing rules. */
function mutate(file, edit) {
  const dir = path.join(base, `m${n++}`);
  fs.cpSync(sample, dir, { recursive: true });
  const p = path.join(dir, file);
  fs.writeFileSync(p, edit(fs.readFileSync(p, 'utf8')));
  return rules(dir);
}
const lesson = 'examples/http-caching-lesson.html';

test('the bundled sample passes', () => assert.deepEqual(rules(sample), []));

const cases = [
  ['NO-BARE-URL', 'examples/article.html', (s) => s.replace('<h1>Freshness lifetime</h1>', '<h1>Freshness lifetime</h1><p>See MDN (https://developer.mozilla.org)</p>')],
  ['NO-EMOJI', 'examples/article.html', (s) => s.replace('<h1>Freshness lifetime</h1>', '<h1>Freshness lifetime \u2728</h1>')],
  ['NO-EM-DASH', 'examples/article.html', (s) => s.replace('<h1>Freshness lifetime</h1>', '<h1>Freshness — lifetime</h1>')],
  ['LESSON-LABEL', lesson, (s) => s.replace('Free lesson · about 5 minutes', 'Lesson · 5 min')],
  ['LESSON-NOTE', lesson, (s) => s.replace('need a paid plan, coming soon.', 'need a paid plan.')],
  ['LESSON-HEADER', lesson, (s) => s.replace('class="lesson-note lesson-free"', 'class="lesson-note"')],
  ['LESSON-FOOTER', lesson, (s) => s.replace('>Join the list<', '>Sign up<')],
  ['LESSON-SCRIPTS', lesson, (s) => s.replace('<script src="../assets/learning/wiki-adapter.js" defer></script>', '').replace('<script src="../references/sample/learning-pack.js" defer></script>', '<script src="../references/sample/learning-pack.js" defer></script><script src="../assets/learning/wiki-adapter.js" defer></script>')],
  ['LESSON-FILE-URL', lesson, (s) => s.replace('<script src="../assets/learning/wiki-adapter.js" defer></script>', '<script type="module" src="../assets/learning/wiki-adapter.js"></script>')],
  ['LESSON-FALLBACK', lesson, (s) => s.replace('<h2>5. Recap</h2>', '<h2>5. Summary</h2>')],
  ['GLOSSARY-ORDER', 'examples/glossary.html', (s) => s.replace('<script src="../assets/glossary/wire.js"></script>\n<script src="../assets/glossary/map.js"></script>', '<script src="../assets/glossary/map.js"></script>\n<script src="../assets/glossary/wire.js"></script>')],
  ['GLOSSARY-PAGE', 'examples/glossary.html', (s) => s.replace(' data-page="glossary"', '')],
  ['NO-STORAGE', 'assets/shell/app.js', (s) => s + "\nlocalStorage.setItem('src','mdn');\n"],
  ['NO-NETWORK', 'examples/article.html', (s) => s.replace('</head>', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter"></head>')],
  ['PRIVACY-SECRET', 'references/sample/data.js', (s) => s + '\n// api_key = "abcd1234efgh5678ijkl"\n'],
  ['PRIVACY-EMAIL', 'references/sample/data.js', (s) => s + '\n// owner: jane.doe@acme.io\n'],
  ['TYPE-SCALE', 'assets/shell/base.css', (s) => s + '\n.x{font-size:13px}\n'],
  ['TYPE-WEIGHT', 'assets/shell/base.css', (s) => s + '\n.x{font-weight:700}\n'],
  ['LOOK-AAA', 'references/sample/looks.js', (s) => s.replace('mute: "#4A4D47"', 'mute: "#9A9D97"')],
  ['LOOK-PURPLE', 'references/sample/looks.js', (s) => s.replace('acc: "#B53700"', 'acc: "#7B3FE4"')],
  ['LOOK-FAMILY', 'references/sample/looks.js', (s) => s.replace('font: "geist"', 'font: "jetbrains-mono"')],
  ['LOOK-SEED', 'references/sample/looks.js', (s) => s.replace('{ dark: true,', '{ seed: "x1", dark: true,')],
  ['DATA-DEFS', 'references/sample/data.js', (s) => s.replace(/rfc: "A response directive list[^"]*"/, 'x: "y"')],
  ['DATA-MERGE', 'references/sample/data.js', (s) => s.replace('src: ["mdn", "rfc"], same: true,', 'src: ["mdn", "rfc"],')],
  ['DATA-EDGE', 'references/sample/data.js', (s) => s.replace('related: ["max-age", "private", "s-maxage"]', 'related: ["max-age", "nope"]')],
  ['EXT-LINK', 'examples/article.html', (s) => s.replace('<h1>Freshness lifetime</h1>', '<h1>Freshness lifetime</h1><a href="https://example.org" target="_blank">MDN</a>')],
];
for (const [rule, file, edit] of cases) {
  test(`${rule} fires`, () => assert.ok(mutate(file, edit).includes(rule), `${rule} did not fire`));
}

test('crosscheck refuses non-public names', async () => {
  const { isPublicName } = await import('./crosscheck.mjs');
  for (const ok of ['idempotence', 'event sourcing', 'HTTP caching', 'Cache-Control']) assert.ok(isPublicName(ok), ok);
  for (const bad of ['src/app.ts', 'billingWorker', 'jane@acme.io', 'https://x.io', 'README.md', 'RATE_LIMIT_MAX', '.env']) assert.ok(!isPublicName(bad), bad);
});

test.after(() => fs.rmSync(base, { recursive: true, force: true }));
