#!/usr/bin/env bash
# Install ORCHESTRATOR OS into Claude Code by symlinking (edits here take effect immediately).
#   ./install.sh                 skill + agents into ~/.claude
#   ./install.sh --project DIR   into DIR/.claude instead (project-scoped)
#   ./install.sh --bin           also link `aos` into ~/.local/bin
#   ./install.sh --uninstall     remove links that point into this repo
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="$HOME/.claude"
BIN=0
UNINSTALL=0
while [ $# -gt 0 ]; do
  case "$1" in
    --project) TARGET="$(cd "$2" && pwd)/.claude"; shift 2 ;;
    --bin) BIN=1; shift ;;
    --uninstall) UNINSTALL=1; shift ;;
    -h|--help) sed -n '2,6p' "$0"; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

links=("$TARGET/skills/orchestrator-os:$HERE/claude/skills/orchestrator-os")
for f in "$HERE"/claude/agents/*.md; do
  links+=("$TARGET/agents/$(basename "$f"):$f")
done
[ "$BIN" = 1 ] && links+=("$HOME/.local/bin/aos:$HERE/bin/aos")

for pair in "${links[@]}"; do
  dst="${pair%%:*}"; src="${pair#*:}"
  if [ "$UNINSTALL" = 1 ]; then
    if [ -L "$dst" ] && [ "$(readlink "$dst")" = "$src" ]; then rm "$dst"; echo "removed $dst"; fi
    continue
  fi
  mkdir -p "$(dirname "$dst")"
  if [ -L "$dst" ]; then
    rm "$dst"
  elif [ -e "$dst" ]; then
    echo "skip: $dst exists and is not a symlink (move it aside first)" >&2
    continue
  fi
  ln -s "$src" "$dst"
  echo "linked $dst"
done

chmod +x "$HERE/bin/aos"
if [ "$UNINSTALL" = 0 ] && [ "$BIN" = 1 ] && ! echo ":$PATH:" | grep -q ":$HOME/.local/bin:"; then
  echo "note: ~/.local/bin is not on PATH. Add: export PATH=\"\$HOME/.local/bin:\$PATH\""
fi
[ "$UNINSTALL" = 0 ] && echo "done. In Claude Code: /orchestrator-os  (agents: aos-researcher, aos-executor, aos-strategist, aos-verifier)"
exit 0
