# /run-sprint

Trigger a full sprint execution: Planner → Reviewer → Implementer.

## Usage
```
/run-sprint <sprint_number>
```

## What this does
1. Reads `SPRINTS/SPRINT-$ARG.md`
2. Runs the Planner agent to produce `SPRINTS/PLAN-$ARG.md`
3. Runs the Reviewer agent — loops up to 5 times until approved
4. Runs the Implementer agent on the approved plan
5. Writes `SPRINTS/SUMMARY-$ARG.md`

## Instructions
Run the sprint orchestrator script:

```bash
~/claude-scripts/run-sprint.sh $ARG
```

Before running, confirm:
- `SPRINTS/SPRINT-$ARG.md` exists
- Working tree is clean (`git status`)
- A pre-sprint safety tag exists or create one: `git tag pre-sprint-$ARG-$(date +%Y%m%d)`
