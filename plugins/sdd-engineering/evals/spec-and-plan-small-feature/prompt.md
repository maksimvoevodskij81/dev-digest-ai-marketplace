---
tags: [sdd, smoke]
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent, Write, Edit]
---

This is a tiny repo (see AGENTS.md). I want one small feature: a `truncate(text, max)` helper in `src/text.ts`
that shortens text longer than `max` characters and adds "..." (the result is never longer than `max`).

Use the sdd-engineering agents in order: first `sdd-engineering:spec-creator` to write the spec to
`specs/truncate/spec.md`, then `sdd-engineering:implementation-planner` to write `specs/truncate/plan.md`.
Do not write product code. Do not ask me questions: where something is unclear, decide it yourself, write the
decision into the spec, and leave no `[NEEDS CLARIFICATION]` markers. I approve the spec now: set its
`Status: approved` before the plan step. Run the plan as single-agent.

Input files: AGENTS.md, README.md, src/text.ts, test/text.test.ts
