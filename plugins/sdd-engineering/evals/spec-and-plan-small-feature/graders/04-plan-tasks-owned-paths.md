---
type: llm
focus:
  source: file
  path: specs/truncate/plan.md
weight: 2
---

A plan file exists at specs/<feature>/plan.md next to the spec. It lists tasks (T1, T2, ...) and every task has an Owned paths line with concrete file paths (for example src/text.ts and test/text.test.ts) and an Acceptance line with a command or check.
