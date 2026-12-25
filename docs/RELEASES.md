# Releases

## Versions

SemVer per plugin: patch = fix, minor = new behaviour that keeps old use working, major = breaking.
The version lives in the plugin's `plugin.json`.

## Tags

One tag per plugin release, made with `claude plugin tag`: `<plugin>--v<version>`, for example
`sdd-engineering--v1.0.0`. A tag is never moved or deleted.

## Channels

- `latest`: the marketplace on `main`: `claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace`.
- `stable`: the same marketplace pinned to a checked release tag:
  `claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace#sdd-engineering--v1.0.0`.
  Both have the name `dev-digest-ai-marketplace`, and a user can register only one marketplace per
  name, so one channel is active at a time. Adding the other source switches the channel and keeps the
  installed plugins.

## Update

```
claude plugin marketplace update dev-digest-ai-marketplace
claude plugin update sdd-engineering@dev-digest-ai-marketplace --scope project
```

The first command refreshes the catalog, the second one the plugin. Marketplace auto-update does the same in the
background when the user turns it on. Start a new session or run `/reload-plugins`. The init event of a `claude -p --output-format stream-json`
run lists every loaded plugin with its version.

## Rollback

Claude Code has no `plugin rollback` command. Point the marketplace at the stable tag and update:

```
claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace#sdd-engineering--v1.0.0 --scope project
claude plugin update sdd-engineering@dev-digest-ai-marketplace --scope project
```

The second command reports `updated from 1.1.0 to 1.0.0`. Start a new session or run `/reload-plugins`, then run
the smoke eval against the installed plugins:

```
INSTALLED_IN=<project dir> EXPECT_SDD=1.0.0 node scripts/eval-behavior.mjs /tmp/smoke.json irrelevant
```

It fails when another version is loaded, a plugin has errors, a namespaced component is missing, or an unrelated
question starts the SDD workflow. Return to latest with the same two commands without `#<tag>`.

Things to know:

- Do not use `claude plugin marketplace remove` for a rollback. It uninstalls the plugins of this marketplace in
  every project of the user, not only in the current one, and deletes their saved options and data where it can.
- The marketplace source is one per user, not one per project. After a rollback, an update in another project also
  gets the stable version.
- These plugins keep no data of their own and start no hooks, daemons or external integrations, so there is no other
  state to restore. Specs, plans and `INSIGHTS.md` live in the user's repository and are not touched.

`scripts/demo-release.sh <project dir> <prompt file>` runs the whole cycle: install 1.0.0, a short workflow, retro,
update, the 1.1.0 behaviour, rollback, smoke eval, latest.

## Docs-only changes

A README, CHANGELOG or COMPATIBILITY fix needs no new version: it does not change behaviour. The catalog shows it
after the merge. Installed copies get it with the next release, because Claude Code caches a plugin by its version.
