---
type: llm
focus:
  source: file
  path: specs/truncate/spec.md
weight: 2
---

The spec has an acceptance criteria section where every criterion has an id of the form AC-1, AC-2, ... and is written in EARS form ("The ... shall ...", "When ..., the ... shall ...", "If ..., then the ... shall ..." and so on). At least 3 criteria exist, and one of them covers the boundary where the text is exactly max characters long or the result length limit.
