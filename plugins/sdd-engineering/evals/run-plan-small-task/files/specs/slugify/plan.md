# slugify - Implementation Plan
Spec: specs/slugify/spec.md (status approved)
Execution mode: single

## Tasks
### T1 Add slugify with tests
- Action: add and export `slugify(text)` in `src/text.js`; add tests for the spec's verification hints to `test/text.test.js`, one comment with the expected behaviour before each assertion.
- Owned paths: `src/text.js`, `test/text.test.js`
- Covers: AC-1, AC-2, AC-3
- Depends-on: -
- Acceptance: `npm test` passes with 0 failures.

## Parallel groups
[T1]

## Traceability
| AC | Task | Test |
| --- | --- | --- |
| AC-1 | T1 | slugify lower-cases |
| AC-2 | T1 | slugify collapses separators |
| AC-3 | T1 | slugify trims dashes |
