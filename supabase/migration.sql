-- Bil Deal CRM — AI columns + test seed data
-- Run this in the Supabase SQL editor (Project: nofseqjksckrphajzgjj).
-- Idempotent: safe to run multiple times. No DELETE / DROP.
-- Test rows are tagged source = 'test' so they are trivial to remove later:
--   DELETE FROM crm_contacts WHERE source = 'test';   (run manually when done)

-- 1) Schema: add AI / enrichment columns -----------------------------------
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS ai_score          integer;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS ai_reasons        jsonb;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS ai_draft          jsonb;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS contact_name      text;   -- may already exist
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS contact_role      text;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS workers_available integer;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS cvr_number        text;
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS source            text;   -- may already exist
ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS last_email_opens  integer;

-- 2) Seed 4 test companies (tagged source = 'test') ------------------------
INSERT INTO crm_contacts
  (company, business_stream, contact_name, contact_role, role, email, status,
   source, ai_score, workers_available, cvr_number, last_email_opens,
   ai_reasons, ai_draft)
SELECT v.company, 'Bil Deal', v.contact_name, v.contact_role, v.contact_role,
       v.email, 'Lead', 'test', v.ai_score, v.workers_available, v.cvr_number,
       v.last_email_opens, v.ai_reasons::jsonb, v.ai_draft::jsonb
FROM (VALUES
  ('MT Højgaard', 'Lars Jensen',   'Projektchef',       'lars.jensen@mthojgaard.dk',   94, 12, '12562233', 3,
   '["Stort betonprojekt i Ørestad med akut behov for støbere","Åbnede de sidste 3 mails inden for 1 time","Tidligere positiv dialog om mandskabsudleje"]',
   '{"subject":"Mandskab til Ørestad-projektet","body":"Hej Lars. Jeg så at I er i gang med et større betonprojekt i Ørestad. Vi har 12 erfarne støbere klar med det samme. Skal vi tage en hurtig snak om behovet denne uge?"}'),
  ('Aarsleff', 'Mette Holm',        'Indkøbsansvarlig',  'mette.holm@aarsleff.com',     87, 8,  '24257797', 2,
   '["Vundet ny rammeaftale og skalerer mandskab op","Tidligere positiv dialog om jernbindere","Sæson matcher vores tilgængelige profiler"]',
   '{"subject":"Jernbindere til ny rammeaftale","body":"Hej Mette. Tillykke med rammeaftalen. Vi har 8 jernbindere og betonfolk klar nu. Giver det mening at vi sender en kort oversigt over profilerne?"}'),
  ('NCC Danmark', 'Jacob Pedersen', 'Entrepriseleder',   'jacob.pedersen@ncc.dk',       71, 5,  '69894011', 1,
   '["Sæsonbetonet behov for murere","Mellemstor pipeline-værdi","Har svaret tidligere men ikke booket møde"]',
   '{"subject":"Murere klar til efteråret","body":"Hej Jacob. Jeg følger op på vores tidligere dialog. Vi har 5 murere ledige fra næste uge. Passer det med jeres kommende opgaver?"}'),
  ('Nordstern', 'Anna Sørensen',    'HR-chef',           'anna.sorensen@nordstern.dk',  68, 4,  '30808460', 0,
   '["Genengagement efter 60 dage uden kontakt","Mindre men varmt lead","Tidligere interesse i tømrere"]',
   '{"subject":"Tømrere til kommende opgaver","body":"Hej Anna. Det er et stykke tid siden vi talte sammen. Vi har 4 tømrere klar nu. Er der noget aktuelt hos jer hvor vi kan hjælpe?"}')
) AS v(company, contact_name, contact_role, email, ai_score, workers_available,
       cvr_number, last_email_opens, ai_reasons, ai_draft)
WHERE NOT EXISTS (
  SELECT 1 FROM crm_contacts c
  WHERE c.company = v.company AND c.source = 'test'
);

-- 3) Evidence: inspect the seeded rows -------------------------------------
SELECT company, ai_score, workers_available, contact_name, contact_role,
       cvr_number, last_email_opens, source
FROM crm_contacts
WHERE source = 'test'
ORDER BY ai_score DESC;
