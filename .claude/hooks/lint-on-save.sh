#!/bin/bash
# PostToolUse hook — runs linter after every file write/edit.
# Runs async (non-blocking) so it doesn't slow down the agent.
# Output is shown in the Claude Code UI but doesn't block execution.
#
# CONFIGURE: uncomment the block that matches your project stack.

INPUT=$(cat)
FILE=$(echo "$INPUT" | jq -r '.tool_input.file_path // .tool_input.path // ""')

# Exit silently if no file path
[ -z "$FILE" ] && exit 0

# ── JS/TS projects ────────────────────────────────────────────
# Uncomment if using ESLint + Prettier:
#
# if echo "$FILE" | grep -qE '\.(ts|tsx|js|jsx)$'; then
#   npx eslint --fix "$FILE" 2>/dev/null
#   npx prettier --write "$FILE" 2>/dev/null
# fi

# ── Python projects ───────────────────────────────────────────
# Uncomment if using Ruff:
#
# if echo "$FILE" | grep -qE '\.py$'; then
#   ruff check --fix "$FILE" 2>/dev/null
#   ruff format "$FILE" 2>/dev/null
# fi

exit 0
