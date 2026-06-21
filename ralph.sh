#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# Ralph — an autonomous coding loop (Geoffrey Huntley's technique).
#
# Fundamentally Ralph is just: `while true; do cat prompt.md | claude -p; done`.
# Each pass, the agent reads prompt.md, completes ONE item from fix_plan.md, verifies
# it (typecheck + build), checks it off, and exits. The loop then runs it again, so
# the backlog drains one task at a time while you do other things.
#
# Usage:   ./ralph.sh [max_iterations]      (default 30)
# Stop:    Ctrl-C, or the agent prints "ALL TASKS COMPLETE" when fix_plan is empty.
# Needs:   the `claude` CLI on PATH.  Logs land in .ralph/ (gitignored).
# ──────────────────────────────────────────────────────────────────────────────
set -uo pipefail

MAX="${1:-30}"
mkdir -p .ralph

if ! command -v claude >/dev/null 2>&1; then
  echo "Ralph: the 'claude' CLI is not on PATH. Install it, then re-run ./ralph.sh" >&2
  exit 1
fi

iter=0
while [ "$iter" -lt "$MAX" ]; do
  iter=$((iter + 1))
  log=".ralph/run-$(printf '%03d' "$iter").log"
  echo "──────────── Ralph loop #$iter  ($(date '+%H:%M:%S')) ────────────"

  # The whole technique, one line: feed the prompt to a fresh agent.
  cat prompt.md | claude -p --dangerously-skip-permissions 2>&1 | tee "$log"

  if grep -q "ALL TASKS COMPLETE" "$log"; then
    echo "Ralph: fix_plan.md is empty. Done after $iter loop(s)."
    break
  fi

  sleep 2
done

echo "Ralph: stopped after $iter loop(s). Logs in .ralph/"
