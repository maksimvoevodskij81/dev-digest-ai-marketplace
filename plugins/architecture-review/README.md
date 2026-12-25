# architecture-review

A read-only `architecture-reviewer` agent. It does not carry rules of its own. It reads the repository's
architecture docs (`CLAUDE.md`, `AGENTS.md`, `README.md` architecture sections, `docs/architecture*`, ADRs, and
the per-folder versions of these), turns them into a numbered rule list, and checks a diff against it. Every
finding cites the doc rule (`path:line`) and the code (`path:line`). If the repo has no written rules, the verdict
is `NO RULES FOUND`.

## Components
- Agent `architecture-reviewer` (model: sonnet). Tools: Read, Glob, Grep, Skill. No Bash: the caller passes the
  changed file list or the diff.

## Install
```
/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace
/plugin install architecture-review@dev-digest-ai-marketplace
```
(Dependencies are installed with it.)

## Dependencies
- `engineering-paved-path` ^1.0.0. The reviewer may read its skills (for example
  `engineering-paved-path:next-best-practices`) to understand a framework when a repo rule points at it.

## How to test
```bash
claude plugin validate plugins/architecture-review
```
In a repo with an architecture rule in `AGENTS.md`, make a change that breaks it, then call
`architecture-review:architecture-reviewer` with the changed files. Expect `FAIL` and a finding that quotes the
rule and its location. In a repo without architecture docs, expect `NO RULES FOUND`.

## More
[CHANGELOG.md](CHANGELOG.md), [COMPATIBILITY.md](COMPATIBILITY.md).
