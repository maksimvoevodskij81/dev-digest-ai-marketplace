// Fails when a plugin file holds an absolute home path or something that looks like a secret.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const rules = [
  [/\/Users\/[^/\s]+\//, 'absolute macOS home path'],
  [/\/home\/[^/\s]+\//, 'absolute Linux home path'],
  [/[A-Z]:\\Users\\/, 'absolute Windows home path'],
  [/sk-ant-[A-Za-z0-9_-]{10,}/, 'Anthropic key'],
  [/sk-or-[A-Za-z0-9_-]{10,}/, 'OpenRouter key'],
  [/gh[pousr]_[A-Za-z0-9]{20,}/, 'GitHub token'],
];

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const problems = walk('plugins').flatMap((file) => {
  const text = readFileSync(file, 'utf8');
  return rules.filter(([re]) => re.test(text)).map(([, what]) => `${file}: ${what}`);
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('portable: ok');
