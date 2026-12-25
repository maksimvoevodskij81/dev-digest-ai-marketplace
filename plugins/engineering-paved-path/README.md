# engineering-paved-path

Shared technical skills, kept in one place so other plugins do not copy them. No dependencies.

## Skills
| Skill | Use for |
|---|---|
| `typescript-expert` | Type-level programming, tsconfig, performance, tooling |
| `unit-testing` | Rules for deterministic vitest unit tests (fixed clock, cleanup, mocks at I/O boundaries, fake LLM) |
| `security` | OWASP Top 10:2025 checks and checklists |
| `zod` | Zod schema validation rules |
| `react-best-practices` | React components, hooks, state, anti-patterns |
| `next-best-practices` | Next.js conventions, RSC boundaries, data patterns |
| `fastify-best-practices` | Fastify routes, plugins, schemas, hooks, deployment |
| `drizzle-orm-patterns` | Drizzle schema, queries, relations, migrations |
| `postgresql-table-design` | PostgreSQL schema, types, indexes, constraints |
| `react-testing-library` | RTL with Vitest: queries, userEvent, async, mocks |
| `mermaid-diagram` | Mermaid diagrams in markdown |

Not included on purpose: skills that describe one specific project's architecture.
The `unit-testing` skill was generalised (no project names); its project-specific evals were dropped.

## Install
```
/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace
/plugin install engineering-paved-path@dev-digest-ai-marketplace
```
(Dependencies are installed with it.)

## Dependencies
None.

## How to test
```bash
claude plugin validate plugins/engineering-paved-path
node scripts/check-portable.mjs
```
Then install the plugin and ask for a task that matches a skill (for example "add unit tests for this function")
and check that the skill is loaded as `engineering-paved-path:<skill>`.

## More
[CHANGELOG.md](CHANGELOG.md), [COMPATIBILITY.md](COMPATIBILITY.md).
