// Fails when a plugin file holds an absolute home path or something that looks like a secret.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const rules = [
  [/\/Users\/[^/\s]+\//, 'absolute macOS home path'],
  [/\/home\/[^/\s]+\//, 'absolute Linux home path'],
  [/[A-Z]:\\Users\\/, 'absolute Windows home path'],
  [/sk-ant-[A-Za-z0-9_-]{10,}/, 'Anthropic key'],
  [/sk-or-[A-Za-z0-9_-]{10,}/, 'OpenRouter key'],
  [/gh[pousr]_[A-Za-z0-9]{20,}/, 'GitHub token'],
];

// Files git knows or would add; ignored local output (eval results) is not part of a release.
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'plugins'], { encoding: 'utf8' }).split('\n').filter(Boolean);

const problems = files.flatMap((file) => {
  const text = readFileSync(file, 'utf8');
  return rules.filter(([re]) => re.test(text)).map(([, what]) => `${file}: ${what}`);
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('portable: ok');
