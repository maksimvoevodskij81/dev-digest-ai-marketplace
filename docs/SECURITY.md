# Security

## Never in a plugin

- secrets, tokens, API keys, `.env` content;
- absolute paths (`/Users/...`, `/home/...`, `C:\Users\...`);
- a hook or script that sends data out of the machine.

`scripts/check-portable.mjs` runs in CI and fails on the first two.

## After an unsafe release

1. Move the `stable` channel back to the last safe tag (docs/RELEASES.md).
2. Release a patch that removes the problem; never re-tag an existing version.
3. Rotate any secret that was published, even for a minute.
4. Write what happened and the fix in the plugin CHANGELOG.
