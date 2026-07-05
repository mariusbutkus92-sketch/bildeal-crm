-- Bil Deal CRM — follow-up tracking columns
-- Run this in the Supabase SQL editor (Project: nofseqjksckrphajzgjj).
-- Idempotent: safe to run multiple times. No DELETE / DROP.
--
-- Adds timestamps used by the dashboard's first-outreach + FU1/FU2/FU3 flow:
--   contacted_at  set when the first outreach email is marked sent (/api/send)
--   fu1_sent_at   set when FU1 is marked sent (/api/followup, stage=fu1)
--   fu2_sent_at   set when FU2 is marked sent (/api/followup, stage=fu2)
--   fu3_sent_at   set when FU3 is marked sent (/api/followup, stage=fu3)

ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS contacted_at TIMESTAMPTZ;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS fu1_sent_at  TIMESTAMPTZ;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS fu2_sent_at  TIMESTAMPTZ;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS fu3_sent_at  TIMESTAMPTZ;
