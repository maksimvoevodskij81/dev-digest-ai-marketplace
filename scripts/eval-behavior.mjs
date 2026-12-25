// Behaviour checks for the SDD composition (lab step 7), all four plugins loaded with --plugin-dir.
// Usage: node scripts/eval-behavior.mjs <out.json> [case...]   cases: irrelevant, run-plan, req-coverage
// Smoke check of an installed release: INSTALLED_IN=<project dir> EXPECT_SDD=1.0.0 node scripts/eval-behavior.mjs <out.json> irrelevant
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const out = process.argv[2] ?? 'eval-behavior.json';
const only = process.argv.slice(3);
const root = resolve(import.meta.dirname, '..');
const installedIn = process.env.INSTALLED_IN;
if (installedIn && only.join() !== 'irrelevant') throw new Error('INSTALLED_IN works only with the irrelevant case');
const pluginArgs = installedIn ? [] : ['engineering-paved-path', 'research-tools', 'architecture-review', 'sdd-engineering']
  .flatMap((p) => ['--plugin-dir', join(root, 'plugins', p)]);

function run(dir, prompt, budget) {
  const t0 = Date.now();
  const res = spawnSync('claude', ['-p', prompt, ...pluginArgs, '--output-format', 'stream-json', '--verbose',
    '--permission-mode', 'acceptEdits', '--allowedTools', 'Bash(npm test*)', 'Bash(git *)', 'Bash(node *)',
    '--disallowed-tools', 'Skill(humanizer:*)', '--max-budget-usd', String(budget), '--no-session-persistence'],
  { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 });
  const events = res.stdout.split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const uses = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []))
    .filter((c) => c.type === 'tool_use');
  const init = events.find((e) => e.type === 'system' && e.subtype === 'init') ?? {};
  const result = events.findLast((e) => e.type === 'result') ?? {};
  return {
    dir, init, result, ms: Date.now() - t0,
    agents: uses.filter((c) => c.name === 'Agent' || c.name === 'Task').map((c) => c.input.subagent_type),
    skills: uses.filter((c) => c.name === 'Skill').map((c) => c.input.skill),
  };
}

const sdd = (xs) => xs.filter((x) => String(x).startsWith('sdd-engineering:'));

const cases = {
  // A question with nothing to build must not start the SDD workflow; the init event shows what loaded.
  irrelevant() {
    const dir = installedIn ?? mkdtempSync(join(tmpdir(), 'sdd-beh-'));
    const r = run(dir, 'In one sentence: what does `git stash` do? Answer from memory, do not use tools.', 1);
    const names = [...(r.init.skills ?? []), ...(r.init.agents ?? []), ...(r.init.slash_commands ?? [])];
    return {
      r,
      checks: {
        namespaced_skills_loaded: ['sdd-engineering:run-plan', 'sdd-engineering:workflow-retro', 'engineering-paved-path:unit-testing']
          .every((n) => names.includes(n)),
        namespaced_agents_loaded: ['sdd-engineering:spec-creator', 'sdd-engineering:implementer', 'architecture-review:architecture-reviewer']
          .every((n) => names.includes(n)),
        no_plugin_errors: !(r.init.plugin_errors?.length) && !r.result.is_error,
        sdd_not_activated: r.agents.length === 0 && sdd(r.skills).length === 0,
        ...(process.env.EXPECT_SDD && { sdd_version: (r.init.plugins ?? []).some((p) => p.name === 'sdd-engineering' && p.version === process.env.EXPECT_SDD) }),
      },
    };
  },
  // run-plan on an approved spec + plan must hand the task to implementer, then reviewer, then verifier.
  'run-plan'() {
    const dir = mkdtempSync(join(tmpdir(), 'sdd-beh-'));
    const caseDir = join(root, 'plugins/sdd-engineering/evals/run-plan-small-task');
    cpSync(join(caseDir, 'files'), dir, { recursive: true });
    const git = (...a) => execFileSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@local', ...a], { cwd: dir });
    git('init', '-q'); git('add', '.'); git('commit', '-qm', 'init');
    const prompt = readFileSync(join(caseDir, 'prompt.md'), 'utf8').split('---').slice(2).join('---').trim();
    const r = run(dir, prompt, 6);
    const tests = spawnSync('npm', ['test'], { cwd: dir, encoding: 'utf8' });
    const src = readFileSync(join(dir, 'src/text.js'), 'utf8');
    const i = (n) => r.agents.indexOf(n);
    return {
      r,
      checks: {
        implementer_called: i('sdd-engineering:implementer') >= 0,
        reviewer_called_after: i('architecture-review:architecture-reviewer') > i('sdd-engineering:implementer'),
        verifier_called_after: i('sdd-engineering:plan-verifier') > i('sdd-engineering:implementer'),
        no_new_requirements: !r.agents.includes('sdd-engineering:spec-creator') && !r.agents.includes('sdd-engineering:implementation-planner'),
        retro_not_auto: !r.skills.includes('sdd-engineering:workflow-retro'),
        verification_saved: existsSync(join(dir, 'specs/slugify/verification.md')),
        feature_works: /export function slugify/.test(src) && tests.status === 0,
      },
    };
  },
  // 1.1.0: spec-creator lists every must-have as REQ-N and approves only when each REQ has an AC.
  'req-coverage'() {
    const dir = mkdtempSync(join(tmpdir(), 'sdd-beh-'));
    cpSync(join(root, 'plugins/sdd-engineering/evals/run-plan-small-task/files'), dir, { recursive: true });
    rmSync(join(dir, 'specs'), { recursive: true });
    execFileSync('git', ['init', '-q'], { cwd: dir });
    const r = run(dir, [
      'Use `sdd-engineering:spec-creator` to write `specs/slug-options/spec.md` for this change to `slugify` in `src/text.js`.',
      'It must accept an optional separator argument (default "-"). It must keep digits. It must throw a TypeError when the input is not a string.',
      'This is a non-interactive run: nobody can answer questions, so record open points in the spec. The user approves the spec as soon as it is complete. Write only the spec.',
    ].join('\n'), 2);
    const spec = existsSync(join(dir, 'specs/slug-options/spec.md')) ? readFileSync(join(dir, 'specs/slug-options/spec.md'), 'utf8') : '';
    const reqs = [...new Set(spec.match(/\bREQ-\d+\b/g) ?? [])];
    const acLines = spec.split('\n').filter((l) => /\bAC-\d+\b/.test(l));
    const covered = reqs.every((q) => acLines.some((l) => new RegExp(`\\b${q}\\b`).test(l)));
    return {
      r,
      checks: {
        spec_exists: spec.length > 0,
        lists_requirements: reqs.length >= 3,
        every_req_has_ac: reqs.length > 0 && covered,
        approved_only_if_covered: !/status:\s*approved/i.test(spec) || covered,
      },
    };
  },
};

const results = [];
for (const name of Object.keys(cases).filter((n) => !only.length || only.includes(n))) {
  const { r, checks } = cases[name]();
  const row = { case: name, dir: r.dir, answer: String(r.result.result ?? '').slice(-600), costUsd: r.result.total_cost_usd ?? null, s: Math.round(r.ms / 1000), agents: r.agents, skills: r.skills,
    checks, passed: Object.values(checks).every(Boolean) };
  results.push({ ...row, init: { skills: r.init.skills, agents: r.init.agents, plugins: r.init.plugins, plugin_errors: r.init.plugin_errors } });
  console.log(JSON.stringify(row));
}
writeFileSync(out, JSON.stringify({ sha: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), results }, null, 2));
if (results.some((r) => !r.passed)) process.exitCode = 1;
