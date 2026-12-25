# Catalog site (GitHub Pages)

A static catalog of this marketplace, built from the repo at build time. No backend.

## Build

- `npm run build:index` runs `scripts/build-index.mjs`. It reads `marketplace.json`, every `plugin.json`, each plugin README, `CHANGELOG.md` and `COMPATIBILITY.md` (if present) and the frontmatter and body of every skill and agent.
- It writes to `site/public/` (not committed): `index.json`, `releases.json` (from git tags `<plugin>--v<version>`, empty list if none), `stats.json` and `bodies/*.md`.
- `site/` is React + TypeScript + Vite (`base: './'`, so it works under `/dev-digest-ai-marketplace/`). `cd site && npm ci && npm run build` writes `site/dist/`.
- `.github/workflows/pages.yml` builds and deploys on push to `main`. `validate.yml` builds both on every pull request. Checkout uses `fetch-depth: 0` so tags are visible.

## Routes (hash routing)

| Route | Page |
|---|---|
| `#/` | Plugin list with stats and a search box |
| `#/search?q=` | Search results (plugins and artifacts) |
| `#/plugin/<name>` | Plugin detail |
| `#/artifact/<plugin>:<name>` | Skill or agent detail |
| `#/whats-new` | Releases from `releases.json`, newest first |
| `#/getting-started` | How to add the marketplace and install |

## index.json

- `plugins[]`: `name`, `version`, `description`, `owner`, `dependencies[]` (`name`, `version` range), `keywords[]`, `compatibility` (the `Requires:` line of the plugin's `COMPATIBILITY.md`, or null), `components[]` (`kind`, `name`), `readme` and `changelog` (path under `public/`, or null).
- `artifacts[]`: `id` (`<plugin>:<name>`), `kind` (`skill` or `agent`), `plugin`, `name`, `description`, `tools`, `model`, `body` (path to the .md file).

## Search

In the browser, with MiniSearch, over name, description, keywords, plugin README and skill/agent bodies. Bodies are fetched lazily on first search. Prefix and fuzzy matching on. Empty query shows everything; no match shows an empty state.

## Detail pages

- Plugin: version, owner, compatibility (only if set), dependencies (links to their plugin pages), components (links to artifact pages), README (and changelog if any), and a Copy install button that copies exactly `/plugin install <name>@dev-digest-ai-marketplace`.
- Artifact: kind, plugin link, description, tools, model, rendered body.
- Getting started shows `/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace`.
- Markdown is rendered with `marked` and always sanitized with DOMPurify before it is injected.
- Loading, empty and error states for every JSON fetch.

## Out of scope

Backend, ratings, download counters.
