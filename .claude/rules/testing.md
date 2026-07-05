# Testing Rules

## Standard — applies to all projects, do not override without documented reason

### Python projects
- Framework: **Pytest** + pytest-asyncio
- Run: `pytest`
- File convention: `tests/test_*.py` at project root
- HTTP testing: `httpx`
- Mocking: `pytest-mock`

## Per-task sequence (Implementer must follow exactly)
1. Run full test suite — record baseline pass/fail count
2. Implement feature code
3. Write tests defined in the plan
4. Run full test suite again — all new tests must pass, zero regressions
5. Commit feature + tests together

## Quality rules
- Every task must have tests — Reviewer rejects plans without them
- Must cover: happy path + at least one failure/edge case
- Must NOT be: trivial assertions, mock-only verification, order-dependent tests
- Feature and test code always commit together — never one without the other

## Evidence rule
Never claim "tests passed" — paste the actual test runner output in the summary.
