#!/usr/bin/env bash
# The whole release cycle on camera, in a project that does not have the plugins yet:
# install 1.0.0 -> run a short SDD workflow -> manual retro -> update to 1.1.0 -> roll back to 1.0.0 -> smoke eval -> latest.
# Usage: scripts/demo-release.sh <project dir> <workflow prompt file>
# It costs about $4 of model calls and leaves local commits in the project: use a throwaway clone.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PROMPT=$(cat "$2")
cd "$1"
MP=dev-digest-ai-marketplace
REPO=maksimvoevodskij81/dev-digest-ai-marketplace
PAUSE=${PAUSE:-2}

step() { printf '\n\033[1;36m== %s\033[0m\n' "$*"; sleep "$PAUSE"; }
run() { printf '\033[2m$ %s\033[0m\n' "$*"; "$@"; }
versions() { claude plugin list --json | node -e '
  const mine = JSON.parse(require("fs").readFileSync(0, "utf8")).filter((p) => p.id.endsWith("@'"$MP"'") && p.projectPath === process.cwd());
  for (const p of mine) console.log("  " + p.id + "  " + p.version + (p.errors?.length ? "  ERRORS " + JSON.stringify(p.errors) : ""));
  const bad = mine.filter((p) => p.errors?.length).length; console.log("  plugins: " + mine.length + ", with errors: " + bad);
  if (bad || mine.length !== 4) process.exit(1);'; sleep "$PAUSE"; }
# Runs Claude Code headless and prints, live, which plugin versions loaded and which agents and skills ran.
trace() { claude -p "$@" --output-format stream-json --verbose --permission-mode acceptEdits \
  --allowedTools 'Bash(git *)' 'Bash(dotnet *)' 'Bash(node *)' --disallowed-tools 'Skill(humanizer:*)' < /dev/null | node -e '
  require("readline").createInterface({ input: process.stdin }).on("line", (l) => {
    let e; try { e = JSON.parse(l); } catch { return; }
    if (e.subtype === "init") for (const p of e.plugins ?? []) if (p.source?.endsWith("@'"$MP"'")) console.log("  loaded: " + p.name + "@" + p.version);
    for (const c of Array.isArray(e.message?.content) ? e.message.content : [])
      if (c.type === "tool_use" && ["Agent", "Task", "Skill"].includes(c.name)) console.log("  -> " + (c.input.subagent_type ?? c.input.skill));
    if (e.type === "result") { console.log("  cost: $" + (e.total_cost_usd ?? 0).toFixed(2)); if (process.env.SHOW) console.log(String(e.result).slice(0, 2200)); if (e.is_error) process.exitCode = 1; }
  });'; }

step "1. Clean project: no local SDD agents or skills, no plugins"
ls .claude .claude/agents .claude/skills 2>/dev/null || true
step "2. Add the stable channel and install sdd-engineering 1.0.0"
run claude plugin marketplace add "$REPO#sdd-engineering--v1.0.0" --scope project
run claude plugin install "sdd-engineering@$MP" --scope project
versions
git add .claude && git commit -qm "Install sdd-engineering 1.0.0"
BASE=$(git rev-parse HEAD)

step "3. A short SDD workflow on 1.0.0: spec, plan, code, review, verification"
trace "$PROMPT" --max-budget-usd 6
run git --no-pager log --oneline "$BASE..HEAD"
run git --no-pager diff --stat "$BASE..HEAD"
VERIFICATION=$(git diff --name-only "$BASE..HEAD" | grep 'verification.md$')
run head -5 "$VERIFICATION"; sleep "$PAUSE"

step "4. workflow-retro runs only when a person asks for it"
SHOW=1 trace "/sdd-engineering:workflow-retro deep" --continue --max-budget-usd 2
git add -A && { git diff --cached --quiet || git commit -qm "docs: workflow retro"; }

step "5. Update: switch to the latest channel, refresh the catalog, update the plugin"
run claude plugin marketplace add "$REPO" --scope project
run claude plugin marketplace update "$MP"
run claude plugin update "sdd-engineering@$MP" --scope project
versions

step "6. New behaviour in 1.1.0: a spec lists REQ ids and stays draft while something is open"
trace 'Use `sdd-engineering:spec-creator` to write `specs/demo-currency/spec.md`: the invoice validator must reject an invoice date in the future, must accept today, and must report the field as InvoiceDate. Non-interactive run: record open points in the spec. Write only the spec.' --max-budget-usd 2 --no-session-persistence
grep -m1 -i 'status' specs/demo-currency/spec.md
grep -E 'AC-[0-9]+.*REQ-[0-9]+|REQ-[0-9]+.*AC-[0-9]+' specs/demo-currency/spec.md | cut -c1-150 | head -6
rm -rf specs/demo-currency; sleep "$PAUSE"

step "7. Rollback: back to the stable channel, 1.0.0"
run claude plugin marketplace add "$REPO#sdd-engineering--v1.0.0" --scope project
run claude plugin update "sdd-engineering@$MP" --scope project
versions

step "8. Smoke eval on the installed 1.0.0"
INSTALLED_IN=$PWD EXPECT_SDD=1.0.0 node "$ROOT/scripts/eval-behavior.mjs" "${TMPDIR:-/tmp}/smoke.json" irrelevant > /dev/null && ok=PASS || ok=FAIL
node -e 'const r = require(process.argv[1]).results[0]; for (const [k, v] of Object.entries(r.checks)) console.log("  " + (v ? "ok  " : "FAIL") + " " + k)' "${TMPDIR:-/tmp}/smoke.json"
echo "  smoke eval: $ok"; [ $ok = PASS ]
echo "  the spec, plan and code of the project are still here:"; git --no-pager log --oneline "$BASE..HEAD"; git status --short; sleep "$PAUSE"

step "9. Back to latest"
run claude plugin marketplace add "$REPO" --scope project
run claude plugin update "sdd-engineering@$MP" --scope project
versions
