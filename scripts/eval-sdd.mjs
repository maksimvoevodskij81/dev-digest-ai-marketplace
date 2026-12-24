// Cost + quality run of the sdd-engineering scenario with all four plugins loaded from this repo.
// `claude plugin eval` loads only the target plugin, so sdd-engineering fails with dependency-unsatisfied there.
// Usage: node scripts/eval-sdd.mjs <runs> <out.json>
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const runs = Number(process.argv[2] ?? 3);
const out = process.argv[3] ?? 'eval-sdd.json';
const root = resolve(import.meta.dirname, '..');
const caseDir = join(root, 'plugins/sdd-engineering/evals/spec-and-plan-small-feature');
const prompt = readFileSync(join(caseDir, 'prompt.md'), 'utf8').split('---').slice(2).join('---').trim();
const pluginArgs = ['engineering-paved-path', 'research-tools', 'architecture-review', 'sdd-engineering']
  .flatMap((p) => ['--plugin-dir', join(root, 'plugins', p)]);

// Deterministic graders: each returns true/false from the files the run wrote.
function grade(dir, original) {
  const read = (p) => (existsSync(join(dir, p)) ? readFileSync(join(dir, p), 'utf8') : '');
  const spec = read('specs/truncate/spec.md');
  const plan = read('specs/truncate/plan.md');
  const acLines = spec.split('\n').filter((l) => /\bAC-\d+\b/.test(l) && /\bshall\b/i.test(l));
  const acIds = [...new Set(acLines.map((l) => l.match(/\bAC-\d+\b/)[0]))];
  return {
    spec_exists: spec.length > 0,
    spec_non_goals: /^#+\s*non-goals/im.test(spec),
    spec_ears_ac: acIds.length >= 3,
    spec_approved: /status:\s*approved/i.test(spec) && !spec.includes('[NEEDS CLARIFICATION'),
    plan_owned_paths: /owned paths?/i.test(plan) && /\bT1\b/.test(plan),
    plan_maps_every_ac: acIds.length > 0 && acIds.every((id) => plan.includes(id)),
    no_product_code: read('src/text.ts') === original,
  };
}

const results = [];
for (let i = 1; i <= runs; i++) {
  const dir = mkdtempSync(join(tmpdir(), 'sdd-eval-'));
  cpSync(join(caseDir, 'files'), dir, { recursive: true });
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const original = readFileSync(join(dir, 'src/text.ts'), 'utf8');
  const t0 = Date.now();
  const res = spawnSync('claude', ['-p', prompt, ...pluginArgs, '--output-format', 'stream-json', '--verbose',
    '--permission-mode', 'acceptEdits', '--disallowed-tools', 'Skill(humanizer:*)',
    '--max-budget-usd', '4', '--no-session-persistence'], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 });
  const events = res.stdout.split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const result = events.findLast((e) => e.type === 'result') ?? {};
  const agents = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []))
    .filter((c) => c.type === 'tool_use' && (c.name === 'Agent' || c.name === 'Task')).map((c) => c.input.subagent_type);
  const toolCalls = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []))
    .filter((c) => c.type === 'tool_use').length;
  const checks = grade(dir, original);
  const run = {
    run: i, dir, costUsd: result.total_cost_usd ?? null, durationMs: Date.now() - t0, turns: result.num_turns ?? null,
    usage: result.usage ?? null, toolCalls, agents, error: result.is_error ? result.subtype : (res.status ? `exit ${res.status}` : null),
    checks, passed: Object.values(checks).every(Boolean),
  };
  results.push(run);
  console.log(JSON.stringify({ run: i, costUsd: run.costUsd, s: Math.round(run.durationMs / 1000), passed: run.passed, agents, failed: Object.keys(checks).filter((k) => !checks[k]) }));
}

const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const summary = {
  sha: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  runs, passRate: results.filter((r) => r.passed).length / runs,
  medianCostUsd: median(results.map((r) => r.costUsd)), medianDurationMs: median(results.map((r) => r.durationMs)),
  medianToolCalls: median(results.map((r) => r.toolCalls)),
};
writeFileSync(out, JSON.stringify({ summary, results }, null, 2));
console.log(JSON.stringify(summary));
