#!/usr/bin/env python3
"""
gmail_reply_sync.py — Bil Deal CRM
Scans Gmail inbox for replies from known contacts -> marks as Replied in CRM.

Setup:  pip3 install google-api-python-client google-auth-httplib2 google-auth-oauthlib
Run:    python3 /root/marius-crm-dashboard/scripts/gmail_reply_sync.py
Cron:   */30 * * * * /usr/bin/python3 /root/marius-crm-dashboard/scripts/gmail_reply_sync.py >> /root/gmail_sync.log 2>&1
"""
import json, pickle, re, datetime
from pathlib import Path

BASE    = Path(__file__).parent.parent
CREDS   = BASE / 'credentials.json'
TOKEN   = BASE / 'token.json'
TPICKLE = BASE / 'token.pickle'
API     = 'http://localhost:3000/api/internal/reply-update'
SECRET  = 'nortabyg-deploy-2026'
SCOPES  = ['https://www.googleapis.com/auth/gmail.readonly']
DAYS    = 7

def get_service():
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    import googleapiclient.discovery
    creds = None
    if TOKEN.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
    elif TPICKLE.exists():
        with open(TPICKLE,'rb') as f: creds = pickle.load(f)
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
        TOKEN.write_text(creds.to_json())
    return googleapiclient.discovery.build('gmail','v1',credentials=creds)

def reply_senders(svc):
    after = int((datetime.datetime.now()-datetime.timedelta(days=DAYS)).timestamp())
    res = svc.users().messages().list(userId='me',q=f'in:inbox after:{after}',maxResults=100).execute()
    seen = set()
    for m in res.get('messages',[]):
        full = svc.users().messages().get(userId='me',id=m['id'],format='metadata',
            metadataHeaders=['From','In-Reply-To','References']).execute()
        h = {x['name']:x['value'] for x in full['payload'].get('headers',[])}
        if h.get('In-Reply-To') or h.get('References'):
            em = re.search(r'[\w.+-]+@[\w-]+\.[\w.]+', h.get('From',''))
            if em: seen.add(em.group(0).lower())
    return seen

def crm_update(email):
    import urllib.request
    body = json.dumps({'token':SECRET,'email':email,'status':'Replied'}).encode()
    req = urllib.request.Request(API,data=body,headers={'Content-Type':'application/json'},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=5) as r: return json.loads(r.read())
    except Exception as e: return {'ok':False,'error':str(e)}

def main():
    ts = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    print(f'[{ts}] Starting sync...')
    try: svc = get_service()
    except Exception as e: print(f'Auth error: {e}'); return
    senders = reply_senders(svc)
    print(f'Reply senders found: {len(senders)}')
    updated = 0
    for em in senders:
        r = crm_update(em)
        if r.get('ok'):
            print(f'  OK: {em} -> {r.get("updated",[{}])[0].get("company","?")}')
            updated += 1
        elif 'no contact' not in r.get('error',''):
            print(f'  ERR: {em} - {r.get("error")}')
    print(f'Done: {updated} updated.')

if __name__=='__main__': main()
