// Builds the catalog data for the site: site/public/{index,releases,stats}.json and bodies/*.md.
// No dependencies. Run from the repo root: npm run build:index
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'site/public';
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const readText = (p) => readFileSync(p, 'utf8');
const dirs = (p) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);

// Minimal frontmatter reader: top-level `key: value` lines only; quotes stripped.
function parseDoc(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const k = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!k) continue;
    let v = k[2].trim();
    // block scalars (`>` / `|`) would silently become ">"; fail loudly instead
    if (/^[>|][+-]?$/.test(v)) throw new Error(`frontmatter key "${k[1]}": write it on one line, block scalars are not supported`);
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    fm[k[1]] = v;
  }
  return { fm, body: m[2] };
}

const market = readJson('.claude-plugin/marketplace.json');
rmSync(join(OUT, 'bodies'), { recursive: true, force: true });
mkdirSync(join(OUT, 'bodies'), { recursive: true });
const writeBody = (rel, text) => {
  const file = join(OUT, 'bodies', rel);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, text);
  return `bodies/${rel}`;
};

const plugins = [];
const artifacts = [];

for (const entry of market.plugins) {
  const dir = entry.source.replace(/^\.\//, '');
  const manifest = readJson(join(dir, '.claude-plugin/plugin.json'));
  const name = manifest.name;
  const components = [];

  for (const skill of dirs(join(dir, 'skills')).sort()) {
    const file = join(dir, 'skills', skill, 'SKILL.md');
    if (!existsSync(file)) continue;
    const { fm, body } = parseDoc(readText(file));
    const n = fm.name || skill;
    components.push({ kind: 'skill', name: n });
    artifacts.push({
      id: `${name}:${n}`, kind: 'skill', plugin: name, name: n, description: fm.description || '',
      tools: fm['allowed-tools'] || fm.tools || '', model: fm.model || '',
      body: writeBody(`${name}/skills/${n}.md`, body.trim() + '\n'),
    });
  }
  const agentDir = join(dir, 'agents');
  for (const f of (existsSync(agentDir) ? readdirSync(agentDir) : []).filter((x) => x.endsWith('.md')).sort()) {
    const { fm, body } = parseDoc(readText(join(agentDir, f)));
    const n = fm.name || f.replace(/\.md$/, '');
    components.push({ kind: 'agent', name: n });
    artifacts.push({
      id: `${name}:${n}`, kind: 'agent', plugin: name, name: n, description: fm.description || '',
      tools: fm.tools || '', model: fm.model || '',
      body: writeBody(`${name}/agents/${n}.md`, body.trim() + '\n'),
    });
  }

  const readme = join(dir, 'README.md');
  const changelog = join(dir, 'CHANGELOG.md');
  const compat = join(dir, 'COMPATIBILITY.md');
  plugins.push({
    name,
    version: manifest.version ?? entry.version ?? '',
    description: manifest.description || entry.description || '',
    owner: manifest.author?.name || market.owner?.name || '',
    dependencies: (manifest.dependencies || []).map((d) => (typeof d === 'string' ? { name: d, version: '' } : { name: d.name, version: d.version || '' })),
    keywords: manifest.keywords || entry.keywords || [],
    compatibility: (existsSync(compat) && readText(compat).match(/^Requires: (.+)$/m)?.[1].trim()) || null,
    components,
    readme: existsSync(readme) ? writeBody(`${name}/README.md`, readText(readme)) : null,
    changelog: existsSync(changelog) ? writeBody(`${name}/CHANGELOG.md`, readText(changelog)) : null,
  });
}

// Releases from tags `<plugin>--v<version>`.
let releases = [];
try {
  const out = execFileSync('git', ['for-each-ref', '--format=%(refname:short)|%(creatordate:iso-strict)', 'refs/tags'], { encoding: 'utf8' });
  releases = out.split('\n').filter(Boolean).flatMap((line) => {
    const [tag, date] = line.split('|');
    const m = tag.match(/^(.+)--v(\d+\.\d+\.\d+.*)$/);
    return m ? [{ plugin: m[1], version: m[2], tag, date }] : [];
  }).sort((a, b) => b.date.localeCompare(a.date));
} catch {
  releases = []; // not a git checkout
}

const stats = {
  plugins: plugins.length,
  skills: artifacts.filter((a) => a.kind === 'skill').length,
  agents: artifacts.filter((a) => a.kind === 'agent').length,
  artifacts: artifacts.length,
  releases: releases.length,
};

const w = (f, o) => writeFileSync(join(OUT, f), JSON.stringify(o, null, 2) + '\n');
w('index.json', { marketplace: market.name, plugins, artifacts });
w('releases.json', releases);
w('stats.json', stats);
console.log(`index: ${stats.plugins} plugins, ${stats.skills} skills, ${stats.agents} agents, ${stats.releases} releases`);
