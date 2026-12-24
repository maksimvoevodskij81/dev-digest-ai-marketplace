#!/usr/bin/env bash
# Lab step 11 on camera: update sdd-engineering 1.0.0 -> 1.1.0 in a project, then roll back to 1.0.0
# through a marketplace pinned to the release tag, then return to latest.
# Usage: scripts/demo-release.sh <project dir>   (the project already has sdd-engineering 1.0.0 at project scope)
set -euo pipefail
cd "$1"
MP=dev-digest-ai-marketplace
REPO=maksimvoevodskij81/dev-digest-ai-marketplace
PAUSE=${PAUSE:-2}

step() { printf '\n\033[1;36m== %s\033[0m\n' "$*"; sleep "$PAUSE"; }
run() { printf '\033[2m$ %s\033[0m\n' "$*"; "$@"; }
versions() { claude plugin list --json | node -e '
  const l = JSON.parse(require("fs").readFileSync(0, "utf8")); const cwd = process.cwd();
  for (const p of l.plugins ?? l) if (String(p.id).endsWith("@'"$MP"'") && p.projectPath === cwd) console.log("  " + p.id + "  " + p.version);'; }
# Prints the plugin versions Claude Code actually loaded, from the init event of a headless run.
trace() { claude -p "$1" --output-format stream-json --verbose --permission-mode acceptEdits \
  --disallowed-tools 'Skill(humanizer:*)' --max-budget-usd "$2" --no-session-persistence | node -e '
  const ev = require("fs").readFileSync(0, "utf8").split("\n").flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } });
  const init = ev.find(e => e.subtype === "init") ?? {}; const res = ev.findLast(e => e.type === "result") ?? {};
  for (const p of init.plugins ?? []) if (p.source?.endsWith("@'"$MP"'")) console.log("  trace: " + p.name + "@" + p.version);
  console.log("  cost: $" + (res.total_cost_usd ?? 0).toFixed(2));'; }

step "1. Installed now (project scope)"
versions

step "2. Update to the latest release"
run claude plugin marketplace update "$MP"
run claude plugin update "sdd-engineering@$MP" --scope project
versions

step "3. New behaviour: a spec stays draft until every requirement has an AC"
rm -rf specs/demo-currency
trace 'Use `sdd-engineering:spec-creator` to write `specs/demo-currency/spec.md`: the invoice validator must reject a currency that is not three letters, must accept lower case, and must report the field as Currency. Non-interactive run: record open points in the spec. Write only the spec.' 2
grep -m1 -i '^status' specs/demo-currency/spec.md
grep -o 'REQ-[0-9]*' specs/demo-currency/spec.md | sort -u | tr '\n' ' '; echo

step "4. Rollback: remove the latest channel, add the stable channel pinned to sdd-engineering--v1.0.0"
run claude plugin marketplace remove "$MP" --scope project
run claude plugin marketplace add "$REPO#sdd-engineering--v1.0.0" --scope project
run claude plugin install "sdd-engineering@$MP" --scope project
versions

step "5. Smoke check on the stable channel"
trace 'In one sentence: what does git stash do? Do not use tools.' 1

step "6. Back to latest"
run claude plugin marketplace remove "$MP" --scope project
run claude plugin marketplace add "$REPO" --scope project
run claude plugin install "sdd-engineering@$MP" --scope project
versions
rm -rf specs/demo-currency
