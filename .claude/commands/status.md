# /status

Show current project state: branch, recent commits, test status, and latest sprint summary.

## Instructions
Run the following and present a clean summary:

```bash
echo "=== Branch ==="
git branch --show-current
git status --short

echo "=== Recent commits ==="
git log --oneline -5

echo "=== Tests ==="
npm run test --if-present 2>&1 | tail -5 || pytest --tb=no -q 2>&1 | tail -5

echo "=== Latest sprint summary ==="
ls SPRINTS/SUMMARY-*.md 2>/dev/null | sort | tail -1 | xargs cat 2>/dev/null || echo "No sprint summaries yet"
```

Present the output clearly. If tests are failing, flag it prominently.
