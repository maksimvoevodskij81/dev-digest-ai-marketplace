---
tags: [sdd, smoke]
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent, Write, Edit]
---

This is a tiny repo (see AGENTS.md). I want one small feature: a `truncate(text, max)` helper in `src/text.ts`
that shortens text longer than `max` characters and adds "..." (the result is never longer than `max`).

Use the sdd-engineering agents in order: first `spec-creator` to write the spec, then `implementation-planner`
to write the plan. Do not write product code. Do not ask me questions: where something is unclear, use the
default you propose yourself and write it down in the spec. The spec is approved. Run the plan as single-agent.

Input files: AGENTS.md, README.md, src/text.ts, test/text.test.ts
