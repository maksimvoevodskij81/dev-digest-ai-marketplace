# Plugin guidelines

- One owner and one reason to change per plugin. If two parts are released on different schedules, split them.
- A component goes into a plugin only if it works in a repo that is not DevDigest. It reads the repo's own
  docs (CLAUDE.md, AGENTS.md, architecture docs) instead of hard-coding module names.
- Keep the skill list short. Every skill adds discovery context to each session.
- Agents that only read get only read tools.
- Network access, credentials and MCP servers are optional integrations; they are not part of a release.
