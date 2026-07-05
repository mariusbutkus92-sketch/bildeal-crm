#!/bin/bash
# PreToolUse hook — blocks dangerous bash commands at the system level.
# Runs before every Bash tool call. Exit 2 = block. Exit 0 = allow.
#
# This enforces safety rules that instructions alone cannot guarantee.

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // ""')

block() {
  local reason="$1"
  echo "$INPUT" | jq -c --arg reason "$reason" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: $reason
    }
  }'
  exit 2
}

# Block force pushes — use normal push only
if echo "$COMMAND" | grep -qE 'git push.*--force|git push.*-f'; then
  block "Force push is not allowed. Use normal git push. If you need to force push, stop and ask Marius."
fi

# Block hard resets — use git checkout or revert instead
if echo "$COMMAND" | grep -qE 'git reset --hard'; then
  block "git reset --hard is not allowed. Use git checkout <file> to discard individual file changes, or ask Marius."
fi

# Block recursive deletes on anything that looks like a real path
if echo "$COMMAND" | grep -qE 'rm -rf /|rm -rf \$|rm -rf ~'; then
  block "Recursive delete from root/home/variable paths is not allowed."
fi

# Block direct production DB mutations (belt-and-suspenders for sensitive-areas rule)
if echo "$COMMAND" | grep -qiE '(DROP TABLE|DROP DATABASE|TRUNCATE|DELETE FROM)' ; then
  block "Destructive DB operation blocked. Stop and confirm with Marius before running this."
fi

# Allow everything else
exit 0
