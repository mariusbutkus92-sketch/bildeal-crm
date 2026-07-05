# Git Rules

## Before starting any task
- Run `git status` — working tree must be clean before starting
- Create a feature branch: `git checkout -b feature/[task-slug]`
- Confirm a pre-sprint safety tag exists: `git tag | grep pre-sprint | tail -3`

## Commit discipline
- Commit after every logically complete step — not just at end of task
- Format: `[type]: short description`
  - Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`
- Stage only the files relevant to that commit — never `git add .` blindly
- Feature code and test code commit together as one unit — never split them
- Never commit: `.env*` files, private keys, secrets, `console.log` debug statements

## Branch rules
- All sprint work happens on `feature/sprint-N`
- Never commit directly to `main`
- Never `git push --force` under any circumstances

## Before merging to main
- All tests pass
- No secrets in `git diff main...HEAD`
- No leftover debug code
- Implementation summary written to `SPRINTS/SUMMARY-N.md`
