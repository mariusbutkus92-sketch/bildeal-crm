#!/usr/bin/env python3
"""
gmail_sent_sync.py
Scans Gmail SENT folder for the last 30 days.
For each sent email, tries to match recipient email against crm_contacts.
If matched, inserts a contact_events row (event_type='email_sent') with subject as note.
Skips duplicates using Gmail message ID stored in the note field.
Run: */30 * * * * /root/marius-assistant/venv/bin/python3 /root/marius-crm-dashboard/scripts/gmail_sent_sync.py >> /root/gmail_sent_sync.log 2>&1
"""

import os, sys, json, base64, re
from datetime import datetime, timedelta, timezone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CREDS_PATH = os.path.join(BASE_DIR, '..', 'credentials.json')
TOKEN_PATH  = os.path.join(BASE_DIR, '..', 'token.json')
SUPABASE_URL = os.environ.get('NEXT_PUBLIC_SUPABASE_URL', '')
SUPABASE_KEY = os.environ.get('SUPABASE_SERVICE_KEY', '')

# Load env from .env.local if needed
env_path = os.path.join(BASE_DIR, '..', '.env.local')
if os.path.exists(env_path):
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    SUPABASE_URL = os.environ.get('NEXT_PUBLIC_SUPABASE_URL', '')
    SUPABASE_KEY = os.environ.get('SUPABASE_SERVICE_KEY', '')

import requests
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

SCOPES = ['https://www.googleapis.com/auth/gmail.readonly']

def get_gmail_service():
    creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)
    return build('gmail', 'v1', credentials=creds)

def get_contacts():
    """Fetch all contacts with email addresses from Supabase."""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/crm_contacts",
        params={"select": "id,email", "email": "not.is.null"},
        headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}"}
    )
    return {c['email'].lower(): c['id'] for c in r.json() if c.get('email')}

def get_existing_gmail_ids():
    """Get Gmail message IDs already logged to avoid duplicates."""
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/contact_events",
        params={"select": "note", "event_type": "eq.email_sent", "limit": "1000"},
        headers={"apikey": SUPABASE_KEY, "Authorization": f"Bearer {SUPABASE_KEY}"}
    )
    ids = set()
    for row in r.json():
        note = row.get('note', '') or ''
        m = re.search(r'\[gmid:(.*?)\]', note)
        if m:
            ids.add(m.group(1))
    return ids

def log_event(contact_id, subject, gmail_msg_id, sent_at):
    note = f"{subject} [gmid:{gmail_msg_id}]"
    payload = {
        "contact_id": contact_id,
        "event_type": "email_sent",
        "note": note,
        "created_at": sent_at
    }
    requests.post(
        f"{SUPABASE_URL}/rest/v1/contact_events",
        json=payload,
        headers={
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
        }
    )

def main():
    service = get_gmail_service()
    contacts = get_contacts()
    if not contacts:
        print("No contacts with email found.")
        return

    existing = get_existing_gmail_ids()
    print(f"Contacts with email: {len(contacts)}, Already logged: {len(existing)}")

    # Search sent mail from last 30 days
    since = (datetime.now(timezone.utc) - timedelta(days=30)).strftime('%Y/%m/%d')
    results = service.users().messages().list(
        userId='me',
        labelIds=['SENT'],
        q=f'after:{since}',
        maxResults=200
    ).execute()

    messages = results.get('messages', [])
    print(f"Found {len(messages)} sent messages in last 30 days")

    logged = 0
    for msg in messages:
        msg_id = msg['id']
        if msg_id in existing:
            continue

        full = service.users().messages().get(
            userId='me', id=msg_id, format='metadata',
            metadataHeaders=['To', 'Subject', 'Date']
        ).execute()

        headers = {h['name']: h['value'] for h in full.get('payload', {}).get('headers', [])}
        to_header = headers.get('To', '')
        subject = headers.get('Subject', '(no subject)')
        date_str = headers.get('Date', '')

        # Extract email addresses from To header
        to_emails = re.findall(r'[\w.+-]+@[\w.-]+\.[a-z]{2,}', to_header.lower())

        for email in to_emails:
            if email in contacts:
                # Parse date
                try:
                    from email.utils import parsedate_to_datetime
                    sent_at = parsedate_to_datetime(date_str).isoformat()
                except:
                    sent_at = datetime.now(timezone.utc).isoformat()

                log_event(contacts[email], subject, msg_id, sent_at)
                print(f"Logged: {email} — {subject[:60]}")
                logged += 1
                break  # one event per message

    print(f"Done. Logged {logged} new sent emails.")

if __name__ == '__main__':
    main()
