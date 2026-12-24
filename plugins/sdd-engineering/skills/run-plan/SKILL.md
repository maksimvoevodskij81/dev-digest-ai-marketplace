---
name: run-plan
description: Execute an approved implementation plan (specs/<feature>/plan.md, made by implementation-planner) end to end - implementers per parallel group, architecture review with fix iterations, plan-verifier gate, commits per task. Use when the user says /run-plan <plan path> or "implement the plan". Does NOT write specs or plans - spec-creator and implementation-planner are run separately, by hand.
argument-hint: "<plan.md> [single|multi] [extra requirements or design links]"
---

# run-plan

The third step of the SDD pipeline:
```
spec-creator (by hand) -> implementation-planner (by hand) -> /run-plan -> plan-verifier gate -> PR
```
Agents used here: `sdd-engineering:implementer`, `architecture-review:architecture-reviewer`,
`sdd-engineering:plan-verifier`. Commands, layout and conventions come from the repo's own
`CLAUDE.md` / `AGENTS.md`: read them before you start.

## 0. Preflight (stop and ask if any fails)
- The plan exists and has `Spec: <path>`; the spec says `Status: approved` and has no
  `[NEEDS CLARIFICATION]`. Not approved -> stop, tell the user to finish the spec first.
- `spec.md` and `plan.md` are committed **before** any code. Not committed -> commit them now in
  one docs commit.
- Mode: the argument or the plan says `single` or `multi`; if neither, ask once.
- Extra requirements / designs given as arguments are context for the implementers; if they
  contradict the spec, stop and ask - the spec wins until it is changed.
- The working tree is clean; note what is needed for live checks (services, containers, keys).

## 1. Implement, group by group
- Take the plan's `Parallel groups` line. For each group:
  - `multi`: start one `sdd-engineering:implementer` per task, in the background, all at once (disjoint owned
    paths are guaranteed by the plan). `single`: one task at a time, in order.
  - Brief each implementer with: plan path, task id, what earlier tasks already delivered
    (names, paths, commit), and "do not touch" for paths of tasks running in parallel.
- When an implementer reports: read its diff, run the task's acceptance command yourself, then
  commit only that task's owned paths: `feat(<scope>): <task title> (Tn)`. A task that fails its
  acceptance goes back to an implementer with the exact failure (max 2 tries), then to the user.
- Start a task as soon as its dependencies are committed; do not wait for the whole group.

## 2. Checks once, from the main session
After the last group, run the full checks **once** here (not inside every implementer): the
typecheck, lint and unit-test commands that the repo documents, for every module the plan
touches (a module = a top-level folder with its own package manifest or its own `INSIGHTS.md`),
plus the plan's live checks. If you cannot find the commands in the docs, ask the user.

## 3. Review loop
- Start `architecture-review:architecture-reviewer` and give it the changed file list from
  `git diff --name-only <base>..HEAD` plus the diff text of the risky files (it has no shell).
  If it answers `NO RULES FOUND`, tell the user and continue.
- Blockers and majors: fix through an implementer (or yourself if it is a few lines), re-run the
  checks, re-review only the changed files. **Max 2 iterations**, then report what is left.
- Minors: fix if cheap; otherwise list them for the PR description with the reason.
- Extra test writing is **off by default** (token budget). Do it only when the user asks or the
  verifier finds an AC without a test.

## 4. Gate
- `sdd-engineering:plan-verifier` with the plan path and the range. It must trace every AC -> task -> test ->
  commit. Any `missing`/`partial` AC -> back to step 1 for that AC, or to the user if it needs a
  decision. Save its final report to `specs/<feature>/verification.md` and commit it with any new or
  changed `INSIGHTS.md` in one `docs:` commit (for the PR).

## 5. Finish
- Run the `engineering-insights` skill for the touched modules.
- Tell the user: commits, checks, the verifier verdict, open minors, and suggest
  `/workflow-retro deep` (manual).

## Rules
- Only the main session commits. Never push or open a PR without the user's go-ahead.
- Never edit `spec.md` here. A requirement problem goes back to spec-creator via the user.
- Implementers have no guard hook in this plugin: always check their diff before committing, and
  reject edits outside the task's Owned paths.
