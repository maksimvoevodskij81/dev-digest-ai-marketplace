# Cost baseline

What one short SDD workflow costs (spec and plan for a small feature), the levers tried to make
it cheaper, and the quality gate that checks quality did not drop.

**Result:** running `spec-creator` and `implementation-planner` on Sonnet instead of Opus cut the
cost per successful workflow by about 20% (median cost by 26%), and every run still passed the
gate. That change is kept. An earlier attempt, removing duplicated prompt text, saved nothing
and was reverted.

## Setup

| | |
|---|---|
| Plugin | `sdd-engineering` 1.0.0, with `engineering-paved-path`, `research-tools`, `architecture-review` 1.0.0 |
| Scenario | `plugins/sdd-engineering/evals/spec-and-plan-small-feature`: a tiny TypeScript repo; the prompt asks for a spec and a plan for `truncate(text, max)` and no product code |
| Runner | `node scripts/eval-sdd.mjs 3 <out.json>` (Claude Code 2.1.358, `claude -p`, all four plugins via `--plugin-dir`) |
| Models | main session `claude-opus-5-6`; agent models as listed per variant |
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
`sdd-engineering:implementation-planner`. All 9 runs did.

## Numbers

| | Baseline `9176c5c` | A: prompt dedup `5caf01f` | B: Sonnet agents `5843e9a` |
|---|---|---|---|
| Lever | - | prompt text only | model of 2 agents only |
| spec-creator / planner model | opus / opus | opus / opus | sonnet / sonnet |
| Pass rate (gate) | 3/3 | 3/3 | 3/3 |
| Critical false negatives | 0 | 0 | 0 |
| **Cost per successful workflow** (total cost / passed runs) | **$0.86** | **$0.93** | **$0.69** |
| Median cost | $0.87 | $0.94 | $0.65 |
| p95 cost (max of 3) | $0.87 | $0.98 | $0.81 |
| Median latency | 105 s | 116 s | 91 s |
| p95 latency (max of 3) | 108 s | 127 s | 106 s |
| Median turns (main session) | 6 | 9 | 8 |
| Median tool calls | 20 | 24 | 23 |
| Retries | 0 | 0 | 0 |
| Median output tokens | 1,882 | 2,407 | 2,286 |
| Median cache read tokens | 191,588 | 238,182 | 191,865 |
| Median cache write tokens | 34,542 | 35,988 | 36,153 |
| Median uncached input tokens | 10 | 12 | 10 |

Per run: baseline $0.85 / $0.87 / $0.87; A $0.88 / $0.98 / $0.94; B $0.81 / $0.62 / $0.65.
Token counts come from the `usage` field of the final result event. The cost is
`total_cost_usd`, which also covers the sub-agents. Both are Claude Code's estimates, not
billing data.

## Lever A: remove duplicated prompt text (reverted)

The change removed instructions that were repeated in the agent prompts. The planner listed
all ten `engineering-paved-path` skills even though their descriptions are already in its
skill list. The spec-creator repeated the pipeline diagram, and the implementer had a long
"Typical sets" list. Spec-creator was also allowed to write `n/a` in sections a small
feature does not need.

It cut about 150 words. That is tiny next to the ~190k cached tokens a run reads, and the runs
made more calls afterwards. +8% with 3 runs is noise, so the honest reading is "no measurable
saving". The commit was reverted (`3d4b12c`).

## Lever B: Sonnet for spec-creator and implementation-planner (kept)

Only the `model:` line of the two agents changed. Prompts, tools and routing stayed the same.
The work is cheaper per token, and the gate still passed 3/3. Run 1 of B cost more ($0.81)
because it wrote more to the cache, so the per-run spread is wide. B should be re-checked
with more runs, and on a bigger feature, before it is treated as final.

## Caveats

- 3 runs per variant: good enough to see a ~25% change, not a 5-10% one.
- The gate checks structure, not how good the text is. Read a sample spec and plan when a
  model changes.
- The runs used the author's machine, where user-level plugins and `CLAUDE.md` load too and
  add context to every run. They are the same in all variants, so the comparison holds, but
  the absolute numbers are higher than on a clean machine.
