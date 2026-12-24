# Catalog site (GitHub Pages)

A static catalog of this marketplace, built from the repo at build time.

- `scripts/build-index.mjs` reads `marketplace.json` and each `plugin.json` and writes `site/public/index.json`.
- The site lists plugins with search, shows each plugin's version, dependencies, skills and agents, and has a copy-install button.
- `.github/workflows/pages.yml` builds and deploys it on every push to `main`.
