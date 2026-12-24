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

- `latest`: the marketplace on `main`.
- `stable`: a second marketplace entry pinned to a checked tag. Teams that want only checked versions install from it.

## Rollback

Point `stable` back to the previous tag, then run the smoke eval on it. Users on `stable` get the old
version on their next update.
