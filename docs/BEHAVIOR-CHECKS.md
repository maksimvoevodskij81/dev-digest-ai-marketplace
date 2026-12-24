# Behaviour checks: sdd-engineering composition

Lab step 7. Schema validation shows that the files have the right shape. These checks show that the four plugins, loaded together, do the right work.

## Schema

`claude plugin validate .` and `claude plugin validate ./plugins/<name>` pass for the marketplace and all four plugins.

## How the checks run

`node scripts/eval-behavior.mjs <out.json> [case...]` loads all four plugins with `--plugin-dir`, the same way as `scripts/eval-sdd.mjs`, runs `claude -p` in a temp folder and grades the stream-json output and the files with fixed checks. No LLM grader is used.

| Case | Prompt | Checks | Result |
|---|---|---|---|
| `irrelevant` | a `git stash` question | 4 plugins load as 1.0.0 with namespaced skills and agents, no plugin errors, no SDD agent or skill starts | pass, $0.33 |
| `run-plan` | `/sdd-engineering:run-plan specs/slugify/plan.md single` on an approved spec and plan (`evals/run-plan-small-task`) | implementer runs, then `architecture-review:architecture-reviewer`, then `plan-verifier`; spec-creator and planner do not run; workflow-retro does not run; `verification.md` is saved; `npm test` passes | pass, $0.73, 83 s |

The first `run-plan` run failed because of a bug in the fixture, not in the plugin: `node --test test/` does not accept a folder in Node 22. The task's acceptance command failed, and run-plan stopped as its rules say. After the fix to `node --test`, the run passed.

## Lab checklist

| Behaviour | Where it is checked |
|---|---|
| spec-creator writes a spec without implementation details | `eval-sdd.mjs`: `spec_non_goals`, `spec_ears_ac`, `no_product_code` (see COST-BASELINE.md) |
| implementation-planner reads the spec and does not invent requirements | `eval-sdd.mjs`: `plan_maps_every_ac` |
| run-plan hands tasks to the implementer | `run-plan`: `implementer_called` |
| the review gate calls the generalized architecture-reviewer | `run-plan`: `reviewer_called_after` |
| plan-verifier checks the acceptance criteria | `run-plan`: `verifier_called_after`, `verification_saved` |
| workflow-retro runs only on an explicit request | `irrelevant` and `run-plan`: `retro_not_auto` |
| namespaced skills load without warnings | `irrelevant`: `namespaced_skills_loaded`, `no_plugin_errors` |
| an irrelevant request does not start the SDD workflow | `irrelevant`: `sdd_not_activated` |

## Limits

- One run per case. These are smoke checks, not pass-rate numbers.
- spec-creator's clarifying questions are not tested: in `claude -p` nobody can answer them, so the eval prompt asks it to record open points instead.
- Only the negative side of workflow-retro is checked. An explicit `/sdd-engineering:workflow-retro` call was not run.
- User-level plugins (superpowers, humanizer, ponytail) were also loaded on this machine. `humanizer` was blocked with `--disallowed-tools`; the others did not change the result.
