# dev-digest-ai-marketplace

A Claude Code plugin marketplace with the reusable parts of the DevDigest harness:
a spec-driven development (SDD) workflow and the plugins it depends on.

## Install

```bash
claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

## Catalog

https://maksimvoevodskij81.github.io/dev-digest-ai-marketplace/

## Plugins

| Plugin | Version | Depends on |
|---|---|---|
| `engineering-paved-path` | 1.0.0 | - |
| `research-tools` | 1.0.0 | - |
| `architecture-review` | 1.0.0 | engineering-paved-path |
| `sdd-engineering` | 1.1.0 (stable: 1.0.0) | the three above |

Owners are in `CODEOWNERS`. Each plugin has its own README and CHANGELOG.

## Docs

- [CONTRIBUTING.md](CONTRIBUTING.md): how to add or change a plugin.
- [docs/SECURITY.md](docs/SECURITY.md): what the plugins may do and how to report a problem.
- [docs/RELEASES.md](docs/RELEASES.md): versions, tags, channels, update and rollback commands.
- [docs/COST-BASELINE.md](docs/COST-BASELINE.md): cost baseline and one optimisation (Sonnet for spec-creator and implementation-planner: -20% per successful workflow).
- [docs/BEHAVIOR-CHECKS.md](docs/BEHAVIOR-CHECKS.md): behaviour and negative evals.

## Checks

| What | How to run |
|---|---|
| Schema | `claude plugin validate .` and `claude plugin validate ./plugins/<name>` (also in CI) |
| SDD quality and cost | `node scripts/eval-sdd.mjs <runs> <out.json>` |
| Behaviour, negative and 1.1.0 cases | `node scripts/eval-behavior.mjs <out.json> [irrelevant run-plan req-coverage]` |
| Update and rollback | `scripts/demo-release.sh <project dir>` |

## Release history

- 2026-12-24: all four plugins at 1.0.0 (tags `<plugin>--v1.0.0` on `c9d0f36`). Installed at project scope in a separate repository, [InvoiceFlow PR #5](https://github.com/maksimvoevodskij81/InvoiceFlow/pull/5), where one feature went through the whole SDD workflow.
- 2026-12-24: `sdd-engineering` 1.1.0 (tag on `d82dbf6`): spec-creator keeps a spec in draft until every mandatory requirement has an acceptance criterion. The new `req-coverage` eval fails on 1.0.0 and passes on 1.1.0, and the old evals still pass. Rollback to 1.0.0 through the stable channel was rehearsed, and the smoke check passed afterwards.
