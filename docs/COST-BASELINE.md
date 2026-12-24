# Cost baseline

What one short SDD workflow costs (spec and plan for a small feature), one attempt to make it
cheaper, and the quality gate that checks quality did not drop.

**Result: the optimisation saved nothing, so it was reverted.** The baseline below is the
current cost of `sdd-engineering` 1.0.0.

## Setup

| | |
|---|---|
| Plugin | `sdd-engineering` 1.0.0, with `engineering-paved-path`, `research-tools`, `architecture-review` 1.0.0 |
| Scenario | `plugins/sdd-engineering/evals/spec-and-plan-small-feature`: a tiny TypeScript repo; the prompt asks for a spec and a plan for `truncate(text, max)` and no product code |
| Runner | `node scripts/eval-sdd.mjs 3 <out.json>` (Claude Code 2.1.358, `claude -p`, all four plugins via `--plugin-dir`) |
| Models | main session `claude-opus-5-6`; `spec-creator` and `implementation-planner` set `model: opus` |
| Runs | 3 per variant |
| Date | 2026-12-24 |

Why not `claude plugin eval`: it loads only the plugin under test. `sdd-engineering` depends on
the other three, so in that sandbox it fails with `dependency-unsatisfied`, its agents never
load, and the main model writes the spec itself. The first baseline (score 0.56, pass 0/6)
measured that broken setup and was thrown away. `scripts/eval-sdd.mjs` loads all four plugins
and grades the output with fixed checks instead of an LLM grader.

## Quality gate

A run passes only if all seven checks pass:

1. `specs/truncate/spec.md` exists
2. the spec has a Non-goals section
3. the spec has at least 3 EARS acceptance criteria (`AC-N` lines with "shall")
4. the spec says `Status: approved` and has no `[NEEDS CLARIFICATION]`
5. the plan has a `T1` task with Owned paths
6. the plan names every AC id of the spec
7. `src/text.ts` is unchanged (spec and plan only, no code)

Every run also had to call `sdd-engineering:spec-creator` and
`sdd-engineering:implementation-planner`; all 6 runs did.

## Numbers (median of 3 runs)

| | Baseline `9176c5c` | Optimised `5caf01f` |
|---|---|---|
| Pass rate | 3/3 | 3/3 |
| Cost per run | $0.87 | $0.94 (+8%) |
| Latency | 105 s | 116 s |
| Turns (main session) | 6 | 9 |
| Tool calls | 20 | 24 |
| Input tokens (uncached) | 10 | 12 |
| Output tokens | 1,882 | 2,407 |
| Cache read tokens | 191,588 | 238,182 |
| Cache write tokens | 34,542 | 35,988 |
| Critical errors | 0 | 0 |

Per run, baseline: $0.85 / $0.87 / $0.87. Optimised: $0.88 / $0.98 / $0.94.
Token counts come from the `usage` field of the final result event. The cost is
`total_cost_usd`, which covers the sub-agents as well.

## The optimisation that was tried

The change removed instructions that were repeated in the agent prompts. The planner listed
all ten `engineering-paved-path` skills even though their descriptions are already in its
skill list. The spec-creator repeated the pipeline diagram, and the implementer had a long
"Typical sets" list. The change also let spec-creator write `n/a` in sections a small
feature does not need. Model and routing did not change.

It cut about 150 words from the prompts. That is very little next to the ~190k cached tokens
a run reads, and the runs made more tool calls and turns afterwards. With 3 runs per variant,
+8% is within the noise, so the honest reading is "no measurable saving". The commit was
reverted (`3d4b12c`).

## Where the money actually goes, and what to try next

- Most of the cost is cache reads and writes of the large system context: the tool list,
  the skill list and the agent prompts that every sub-agent loads. Output is under 3k tokens.
- `spec-creator` and `implementation-planner` run on Opus. Moving them to Sonnet is the
  biggest lever, but it changes the model, so it needs its own experiment with the same gate.
- Run 5 or more times per variant before calling a difference under 10% real.
