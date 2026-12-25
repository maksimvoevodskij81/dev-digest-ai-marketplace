# sdd-engineering

A Spec-Driven Development pipeline for any repository.

```
spec-creator (WHAT/WHY) -> implementation-planner (HOW) -> /run-plan -> plan-verifier (gate)
```
Specs and plans live in `specs/<feature>/spec.md` and `specs/<feature>/plan.md`. Acceptance criteria are written in
EARS form with ids `AC-N`. The final check traces AC -> task -> test -> commit.

## Components
| Kind | Name | Model | Purpose |
|---|---|---|---|
| agent | `spec-creator` | sonnet | Writes the spec: goals, non-goals, EARS `AC-N`, edge cases. Blocking questions first |
| agent | `implementation-planner` | sonnet | Writes `plan.md`: tasks with owned paths, DAG, every task cites its `AC-N` |
| agent | `implementer` | sonnet | Implements exactly one task inside its owned paths, no commit |
| agent | `plan-verifier` | sonnet | Read-only AC -> task -> test -> commit matrix with PASS/FAIL |
| skill | `run-plan` | - | Runs the plan: implementers, checks, architecture review loop, verifier gate, commits |
| skill | `workflow-retro` | - | Manual retrospective of a finished multi-agent run (tokens, order, savings) |
| skill | `engineering-insights` | - | Appends confirmed findings to a module's `INSIGHTS.md` (append-only) |

The agents read the repo's own `CLAUDE.md` / `AGENTS.md` for commands, layout and conventions. A "module" is a
top-level folder with its own `INSIGHTS.md` or package manifest.

## What the repo must provide
- Typecheck, lint and test commands in its docs (`CLAUDE.md`, `AGENTS.md` or a testing doc). `run-plan` does not
  guess: when it finds no command, it stops and asks. In a headless run nobody can answer, so document them first.
- A clean git working tree. `run-plan` commits one task at a time.

## Install
```
/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace
/plugin install sdd-engineering@dev-digest-ai-marketplace
```
(Dependencies are installed with it.)

## Dependencies
- `engineering-paved-path` ^1.0.0 (skills such as `engineering-paved-path:typescript-expert`)
- `research-tools` ^1.0.0 (`research-tools:researcher`)
- `architecture-review` ^1.0.0 (`architecture-review:architecture-reviewer`)

## Hooks: none, and why
The source harness had guard hooks (read-only Bash, write scope, implementer guard, push test gate). They are not
included:
- Plugin agents cannot declare their own hooks. A plugin-level `hooks/hooks.json` fires for every tool call in the
  whole session, so an implementer guard (blocks `git commit`) or a write-scope guard would also block the main
  session, which must commit. It cannot be scoped to one agent reliably.
- The source guards hard-code project paths and package-manager commands. The push test gate runs one fixed
  project test command, so it is not generic.

The agent prompts keep the same rules in text (only the spec or plan file, only Owned paths, no commits, no
dependency changes). `run-plan` checks every implementer diff before it commits.

## Evals
`evals/spec-and-plan-small-feature`: a tiny repo, a request for a `truncate` helper. Six graders check that the
spec has goals, non-goals and EARS `AC-N`, and that the plan lists tasks with owned paths and maps every AC to a
task. One run, 25 turns max. It costs money, so run it on purpose:
```bash
claude plugin eval plugins/sdd-engineering --scaffold --allow-tools Write Edit --runs 1 --max-cost-usd 5
```

## How to test
```bash
claude plugin validate plugins/sdd-engineering
node scripts/check-portable.mjs
```

## More
[CHANGELOG.md](CHANGELOG.md) lists the releases, [COMPATIBILITY.md](COMPATIBILITY.md) the Claude Code versions.
