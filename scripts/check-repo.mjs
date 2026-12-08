// Repo hygiene that used to live as prose: versions agree, every path the docs mention exists,
// relative links resolve, the skill front matter is valid, and the agent-facing text stays small.
// Usage: node scripts/check-repo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const fails = [];
const fail = (rule, msg) => fails.push(`${rule} ${msg}`);

// Agent-facing text budget, in bytes. Raising it should be a deliberate, reviewed change:
// anything a script can decide belongs in check-wiki.mjs, shot.mjs or check-glossary.mjs.
export const BUDGET = { 'SKILL.md': 1500 };

const skill = read('SKILL.md');
const fm = skill.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) fail('SKILL-FRONTMATTER', 'SKILL.md needs YAML front matter');
else {
  if (!/^name:\s*wiki-this\s*$/m.test(fm[1])) fail('SKILL-FRONTMATTER', 'name must be wiki-this (the folder name)');
  const d = (fm[1].match(/^description:\s*"?(.*?)"?\s*$/m) || [])[1] || '';
  if (!d || d.length > 1024) fail('SKILL-FRONTMATTER', `description must be 1-1024 characters (is ${d.length})`);
}
for (const [f, max] of Object.entries(BUDGET)) {
  const n = Buffer.byteLength(read(f));
  if (n > max) fail('TEXT-BUDGET', `${f} is ${n} bytes (budget ${max}); move enforceable rules into a check instead of prose`);
}

const pkg = JSON.parse(read('package.json')).version;
const skillV = (skill.match(/^\s*version:\s*"?([\d.]+)"?/m) || [])[1];
const logV = (read('references/changelog.md').match(/^## ([\d.]+)/m) || [])[1];
if (!(pkg === skillV && pkg === logV)) fail('VERSION', `package.json ${pkg}, SKILL.md ${skillV}, changelog ${logV} must match`);

const docs = ['SKILL.md', 'README.md', ...fs.readdirSync(path.join(root, 'references')).filter((f) => f.endsWith('.md')).map((f) => `references/${f}`),
  'assets/glossary/PIN.md', 'assets/learning/PIN.md'].filter((f) => fs.existsSync(path.join(root, f)));
for (const f of docs) {
  const text = read(f);
  // Backticked repo paths, e.g. `scripts/shot.mjs` or `<skill-dir>/assets/glossary/`.
  for (const m of text.matchAll(/`(?:<skill-dir>\/)?((?:scripts|assets|references|examples|docs)\/[^`\s*<>]+?)`/g)) {
    const p = m[1].replace(/[.,:;)]+$/, '');
    if (!fs.existsSync(path.join(root, p))) fail('DOC-PATH', `${f} mentions ${p}, which does not exist`);
  }
  for (const m of text.matchAll(/\]\(((?!https?:|mailto:|#)[^)\s]+)\)/g)) {
    const target = m[1].split('#')[0];
    if (target && !fs.existsSync(path.join(root, path.dirname(f), target))) fail('DOC-LINK', `${f} links to ${m[1]}, which does not exist`);
  }
}
const scripts = JSON.parse(read('package.json')).scripts;
for (const [name, cmd] of Object.entries(scripts)) for (const m of cmd.matchAll(/scripts\/[\w.-]+/g)) if (!fs.existsSync(path.join(root, m[0]))) fail('NPM-SCRIPT', `${name} runs missing ${m[0]}`);

for (const f of fails) console.log(f);
console.log(fails.length ? `check-repo: ${fails.length} failure(s)` : 'check-repo: pass');
process.exit(fails.length ? 1 : 0);
