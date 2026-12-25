// Fails when files that change a plugin's behaviour differ from <base> but its version does not:
// Claude Code caches a plugin by version, so users would never get the change.
// Usage: node scripts/check-version.mjs <base commit>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const docsOnly = /^plugins\/[^/]+\/(README|CHANGELOG|COMPATIBILITY)\.md$|^plugins\/[^/]+\/evals\//;

const changed = git('diff', '--name-only', `${base}...HEAD`, '--', 'plugins').split('\n').filter((f) => f && !docsOnly.test(f));
const problems = [...new Set(changed.map((f) => f.split('/')[1]))].filter((name) => {
  const manifest = `plugins/${name}/.claude-plugin/plugin.json`;
  try {
    return JSON.parse(git('show', `${base}:${manifest}`)).version === JSON.parse(readFileSync(manifest, 'utf8')).version;
  } catch {
    return false; // a new or removed plugin: nothing to compare
  }
});

if (problems.length) {
  console.error(problems.map((p) => `${p}: files changed, version in plugin.json did not`).join('\n'));
  process.exit(1);
}
console.log('versions: ok');
