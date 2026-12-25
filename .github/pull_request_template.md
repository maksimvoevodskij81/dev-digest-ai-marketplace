## What changes

## Checklist
- [ ] `claude plugin validate .` and `claude plugin validate plugins/<name> --strict` pass
- [ ] `node scripts/check-portable.mjs` passes: no secrets, no absolute paths
- [ ] behaviour changed: `version` in `plugin.json` is bumped and `CHANGELOG.md` has an entry
- [ ] behaviour changed: evals ran on the old and the new version
- [ ] new plugin: added to `.claude-plugin/marketplace.json` and `CODEOWNERS`
- [ ] references to other plugins use the namespace (`plugin:component`)

## New permissions, network access or breaking changes
