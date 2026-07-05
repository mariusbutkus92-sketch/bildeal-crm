# Multi-Agent Rules

This project uses the following pipeline orchestrated via `~/claude-scripts/run-sprint.sh`:

```
[Human: optionally write SPRINTS/CONTEXT-N.md before running]
Explorer               (skipped if CONTEXT-N.md already exists)
→ Planner ↔ Pre-Reviewer   (up to 4 rounds — gates architecture only)
→ Implementer
→ Debugger                  (only on hard failure)
→ Post-Reviewer ↔ Fixer    (up to 2 rounds — gates the code)
→ Summariser
→ Auto-merge → main
```

## Orchestrator rule (critical)
Every agent is called explicitly by `run-sprint.sh`. No agent calls another agent internally.
If you think you need to invoke another agent, stop — that is the orchestrator's job.
This prevents silent failures where an agent "calls" another but nothing actually runs.

## As Explorer
- Run before the Planner **only if** `SPRINTS/CONTEXT-N.md` does not already exist
  (if it exists, the human pre-seeded it with verified facts — do not overwrite it)
- Read the sprint file, then read every source file relevant to its tasks
- Output a context brief to `SPRINTS/CONTEXT-N.md`: relevant files and their current state,
  existing test coverage, dependencies, gotchas, and a summary for the Planner
- Do NOT plan or implement anything — context only
- Be specific: reference actual function names, variable names, file paths from the real code

## As Planner
- Read `SPRINTS/SPRINT-N.md` in full before producing anything
- Read `SPRINTS/CONTEXT-N.md` (from Explorer) — plan based on actual code, not assumptions
- If `SPRINTS/REJECTIONS-N.md` exists: read it first, then open your plan with a
  **"Rejection fixes"** section that maps each prior rejection to how this plan addresses it.
  The Reviewer will check this section. A plan that repeats a rejected pattern is rejected again.
- For every task define: goal, exact files, specific changes, test cases, success criteria, commit message
- Test cases are mandatory — a plan without them will be rejected
- Note ambiguities rather than assuming — flag them explicitly
- Output plan to `SPRINTS/PLAN-N.md`, then stop

## Common rejection patterns — check before outputting a plan
These have caused repeated plan rejections in practice. Verify each one before finishing:
- Missing explicit git branch creation as a task step
- Using deprecated stdlib functions (e.g. `datetime.utcnow()`, old `os.path` patterns)
- API endpoint assumptions without validation against actual API docs or Explorer context
- Silent pagination truncation — assuming first page = complete data; always handle all pages
- No streaming for data ingestion tasks (see data ingestion rules below)
- Vague success criteria ("it works", "returns data") — must be specific and verifiable
- Missing validation evidence specification for each task

## As Pre-Reviewer (architectural gatekeeper — not a code reviewer)
**Mandate: catch things that will cause the wrong thing to be built.**
Plans are not code. Do not review them as code.

Block on (architectural/coverage issues only):
- Any sprint goal with no task in the plan
- File paths or module names that don't exist or don't match the codebase
- Structurally wrong approach (wrong data flow, calling non-existent method, wrong model)
- Broken execution order where task B depends on task A but A comes after B
- Scope creep (files touched that the sprint did not ask for)
- Any task with no test file and test names defined
- Sensitive area (auth, payments, DB schema, .env) touched without an explicit flag

Do NOT block on (these are Post-Reviewer's job after tests run):
- Pseudocode quality or null guard presence in plan descriptions
- Whether test assertions are deterministic or specific
- Minor edge cases not listed in test definitions
- Anything the Implementer's test runner will surface

If `SPRINTS/REJECTIONS-N.md` exists: verify the plan's "Rejection fixes" section
addresses every prior rejection. If any prior architectural issue reappears, reject.

Output verdict appended to `SPRINTS/PLAN-N.md`:
- `REVIEWER VERDICT: APPROVED` or `REVIEWER VERDICT: REVISION NEEDED`

## As Implementer
- Only proceed after `REVIEWER VERDICT: APPROVED` in plan file
- Per task: run tests (baseline) → implement → write tests → run full suite → commit
- Hard stop if: regression introduced, test cannot pass, sensitive area encountered outside plan scope
- Output goes to `SPRINTS/sprint-N-impl.log` (stdout redirect)
- End output with exactly `IMPLEMENTATION STATUS: COMPLETE` or `IMPLEMENTATION STATUS: FAILED`
  (machine-read by the orchestrator to decide whether to call the Debugger)
- Do NOT write SUMMARY-N.md — that is the Summariser's job
- Do NOT create git tags — that is the orchestrator's responsibility

## As Debugger
- Called automatically when Implementer logs `IMPLEMENTATION STATUS: FAILED`
- Diagnose the specific failure from `SPRINTS/sprint-N-impl.log`
- Apply the MINIMUM fix — do not refactor, expand scope, or touch passing tests
- Run the full test suite and paste actual output
- Append attempt to `SPRINTS/DEBUG-N.md` ending with `DEBUGGER STATUS: FIXED` or `DEBUGGER STATUS: FAILED`
- If FIXED: commit the fix
- If still failing after reading previous debug attempts: stop and report clearly

## As Post-Reviewer
- Runs after Implementer (and Debugger if needed) — reviews committed code, not the plan
- Reads the git diff and checks: security issues, spec compliance, test coverage, regressions
- Classify each issue as CRITICAL, SIGNIFICANT, or MINOR
- Output verdict to `SPRINTS/POST-REVIEW-N.md`:
  - `POST-REVIEWER VERDICT: APPROVED` or `POST-REVIEWER VERDICT: REVISION NEEDED`
- CRITICAL and SIGNIFICANT issues block merge; MINOR issues are noted but not blocked on

## As Fixer
- Called when Post-Reviewer outputs REVISION NEEDED
- Read `SPRINTS/POST-REVIEW-N.md` — address CRITICAL and SIGNIFICANT issues only
- Do NOT touch MINOR issues
- Make the minimum change; run full test suite; commit
- Append attempt to `SPRINTS/FIX-N.md` ending with `FIXER RESULT: COMPLETE` or `FIXER RESULT: BLOCKED`
- If you cannot fix an issue confidently, write BLOCKED with a clear explanation

## As Summariser
- Runs after Post-Reviewer approves — writes the human-readable `SPRINTS/SUMMARY-N.md`
- Read the approved plan, git log, and run the test suite to get current state
- Do NOT rely on the Implementer's output for test results — run tests fresh
- Summariser is the ONLY agent that writes SUMMARY-N.md (Implementer does not write it)
- End with `SUMMARY STATUS: COMPLETE` (machine-read by orchestrator)

## Data ingestion rules
Any task that fetches data from an external API or reads a large dataset must:
1. **Estimate volume first** — call a count endpoint or check docs before fetching all data
2. **Stream / chunk inserts** — never accumulate unbounded records in RAM; insert in batches
3. **Paginate as a generator** — yield pages as they arrive, do not collect all pages into a list
4. **Test with a limit** — verify with `--limit 100` or equivalent before a full run
5. **Document non-obvious API semantics** — if a filter name doesn't mean what it says
   (e.g. `active=true` includes closed records), note it in the plan and in a comment in the code
Sprint files must specify expected data volumes for ingestion tasks when known.

## Status and log file naming
The orchestrator writes real-time heartbeats to `SPRINTS/SPRINT-N.status`.
Agent log files follow the convention: `SPRINTS/sprint-N-<agent>.log`
(e.g. `sprint-1-implementer.log`, `sprint-1-planner.log`)
The monitor should read `SPRINT-N.status` for live progress and `SUMMARY-N.md` as the
completion signal — not a raw log file which may only flush at process exit.

## Scope discipline (all agents)
- Never expand beyond what the sprint file defines
- If something unexpected appears, stop and report — do not fix it silently
