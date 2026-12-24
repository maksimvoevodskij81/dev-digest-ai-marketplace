# Changelog

## 1.1.0 - 2026-12-24

- spec-creator lists every must-have as `REQ-N` and keeps the spec in `Status: draft` until each REQ has at least one AC that names it. Specs without REQ ids still work.
- workflow-retro finds its script through `${CLAUDE_SKILL_DIR}` instead of `${CLAUDE_PLUGIN_ROOT}`.
- New behaviour eval case `req-coverage` (`scripts/eval-behavior.mjs`).

## 1.0.0 - 2026-12-24

First release. Agents spec-creator, implementation-planner, implementer, plan-verifier; skills run-plan, workflow-retro, engineering-insights. Needs engineering-paved-path, research-tools and architecture-review ^1.0.0.

- spec-creator and implementation-planner run on Sonnet: -20% cost per successful workflow, gate 3/3 (docs/COST-BASELINE.md).
- Behaviour checks pass (docs/BEHAVIOR-CHECKS.md).
