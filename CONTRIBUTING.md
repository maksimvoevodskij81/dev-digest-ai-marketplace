# Contributing

## Where things go

```
plugins/<name>/
├── .claude-plugin/plugin.json   name, version, description, dependencies
├── skills/<skill>/SKILL.md
├── agents/<agent>.md
├── hooks/hooks.json             optional
├── evals/                       behaviour evals for `claude plugin eval`
├── README.md                    what it does, what it needs, how to test it
├── CHANGELOG.md                 one entry per release
└── COMPATIBILITY.md             a `Requires:` line (shown in the catalog) and what was tested
```

Every plugin is also listed in `.claude-plugin/marketplace.json` with `source: ./plugins/<name>`.

## Manifest fields

- `name`: kebab-case, the same as the folder.
- `version`: SemVer. Bump it in the same PR as the change (see docs/RELEASES.md).
- `dependencies`: other plugins from this marketplace, as `{ "name", "version": "^X.Y.Z" }`.

## Dependency rules

- Depend only on plugins in this marketplace.
- Refer to a component of another plugin by its full name: `research-tools:researcher`.
- A technical skill lives once, in `engineering-paved-path`. Do not copy it into another plugin.
- No cycles.

## Checks

```bash
claude plugin validate .
claude plugin validate plugins/<name>
node scripts/check-portable.mjs
claude plugin eval plugins/<name>      # when the plugin has evals
```

## Pull request checklist

- [ ] `claude plugin validate` passes for the marketplace and the changed plugins
- [ ] no secrets, no absolute paths, no project-specific names (docs/SECURITY.md)
- [ ] version bumped and the change noted in the plugin CHANGELOG (a docs-only change needs neither)
- [ ] evals pass for a behaviour change
