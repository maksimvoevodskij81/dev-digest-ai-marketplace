# Releases

## Versions

SemVer per plugin: patch = fix, minor = new behaviour that keeps old use working, major = breaking.
The version lives in the plugin's `plugin.json`.

## Tags

One tag per plugin release, made with `claude plugin tag`: `<plugin>--v<version>`, for example
`sdd-engineering--v1.0.0`. A tag is never moved or deleted.

## Update

Users get a new version through `claude plugin marketplace update` or marketplace auto-update.

## Channels

- `latest`: the marketplace on `main`: `claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace`.
- `stable`: the same marketplace pinned to a checked release tag:
  `claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace#sdd-engineering--v1.0.0`.
  Both have the name `dev-digest-ai-marketplace`, and a user can register only one marketplace per
  name, so a project uses one channel at a time.

## Update

```
claude plugin marketplace update dev-digest-ai-marketplace
claude plugin update sdd-engineering@dev-digest-ai-marketplace --scope project
```

Start a new session or run `/reload-plugins`. The init event of a `claude -p --output-format stream-json`
run lists every loaded plugin with its version.

## Rollback

Claude Code has no `plugin rollback` command. Switch the project to the stable channel:

```
claude plugin marketplace remove dev-digest-ai-marketplace --scope project
claude plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace#sdd-engineering--v1.0.0 --scope project
claude plugin install sdd-engineering@dev-digest-ai-marketplace --scope project
```

`marketplace remove` uninstalls the plugins from that marketplace and deletes their saved options and
data where it can. These plugins keep no data of their own: specs, plans and `INSIGHTS.md` live in the
user's repository and are not touched. Then run the smoke check (the `irrelevant` case of
`scripts/eval-behavior.mjs`, or step 5 of the demo script). Return to latest with the same three
commands without `#<tag>`.

`scripts/demo-release.sh <project dir>` runs update, the 1.1.0 behaviour check, rollback, smoke check
and the return to latest in one go. It was rehearsed on 2026-12-24 on a copy of InvoiceFlow: 1.0.0 ->
1.1.0 (spec stayed `draft` with REQ-1..3), stable channel back to 1.0.0 (trace showed
`sdd-engineering@1.0.0`), then latest 1.1.0 again.
