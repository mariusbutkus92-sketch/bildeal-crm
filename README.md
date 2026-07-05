# Bil Deal CRM Dashboard

Next.js dashboard for Bil Deal ApS pipeline. Reads from its own separate Supabase project.

## Deploy to Vercel

1. Push this repo to GitHub
2. Import to Vercel
3. Create a **new, separate** Supabase project for this instance (do not reuse another project's database)
4. Set environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = your new Supabase project URL
   - `SUPABASE_SERVICE_KEY` = your new project's service role key
   - `ANTHROPIC_API_KEY` = for the AI assistant chat
   - `DASHBOARD_PASSWORD` = your own password gate
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` = your own Google Cloud OAuth app
   - `STRAVA_CLIENT_ID` / `STRAVA_CLIENT_SECRET` = your own Strava API app

## Features
- Today view: pipeline actions, calendar, inbox summary, weekly insights
- 9-stage pipeline: manual contact management, priority scoring
- Google Calendar integration: real event booking, My Day/My Week
- Gmail read-only inbox summary
- Strava integration: recent activity, weekly distance
- Manual email compose (AI-generated drafts available on request)
- CVR company lookup when manually adding a contact
