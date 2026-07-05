# Sensitive Areas & DB Rules

## Always ask before touching
Stop and ask Vitalijus before making any change to:

- `/payments/*` or any Stripe / billing code
- `/auth/*` or any authentication / session logic
- Database migration files
- `.env.*` files of any kind
- Firebase security rules (`firestore.rules`, `storage.rules`)
- Deploy scripts (`/scripts/deploy*`)
- Any file with `SECRET`, `KEY`, or `TOKEN` in the name

## Database rules
- Never run raw `DELETE` or `DROP` without explicit confirmation
- Schema changes must go through migration files — never direct `ALTER` on production
- Firebase: never modify security rules without showing the diff first
- Always confirm which environment (dev vs production) before any DB write
- After any schema change: run an inspection query and paste the output as evidence
  - PostgreSQL: `psql -c "\d tablename"`
  - Firebase: document the collection structure change explicitly

## Evidence rule
Never claim "migration ran successfully" — paste the actual migration tool output.
If the DB was touched, paste schema inspection output proving the change landed.
