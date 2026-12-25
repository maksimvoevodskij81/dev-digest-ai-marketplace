# research-tools

A read-only `researcher` agent. It answers questions from the current repository (code, docs, specs,
`INSIGHTS.md`, config) or from public web sources, and returns a structured report with `path:line` or URL
evidence and an explicit "not found" list.

## Components
- Agent `researcher` (model: sonnet). Tools: Read, Glob, Grep, WebSearch, WebFetch. It has no Write, Edit or Bash.

## Install
```
/plugin marketplace add maksimvoevodskij81/dev-digest-ai-marketplace
/plugin install research-tools@dev-digest-ai-marketplace
```
(Dependencies are installed with it.)

## Dependencies
None.

## Notes
The source harness also guarded Bash with a hook. A plugin agent cannot carry its own hooks, so this agent
simply has no Bash tool (it cannot read git history). WebSearch and WebFetch are built-in tools, not an MCP server.

## How to test
```bash
claude plugin validate plugins/research-tools
```
Then ask `research-tools:researcher` "where is X configured in this repo?" and check that every finding has a
`path:line`, and that a question it cannot answer ends up under "Not found".

## More
[CHANGELOG.md](CHANGELOG.md), [COMPATIBILITY.md](COMPATIBILITY.md).
