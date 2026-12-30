#!/usr/bin/env python3
"""App Store Connectの鍵とアプリの登録を、Macを使う前に確かめる。鍵の中身は表示しない。(要: pip install 'pyjwt[crypto]')"""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
import jwt

BUNDLE = 'com.nzlab.elementia'
bad = []
val = {k: os.environ.get(k, '').strip() for k in ('ASC_KEY_ID', 'ASC_ISSUER_ID', 'ASC_KEY_P8', 'APPLE_TEAM_ID')}
for k, v in val.items():
    if not v: bad.append(f'Secrets に {k} がありません')
if val['ASC_KEY_ID'] and not re.fullmatch(r'[A-Z0-9]{10}', val['ASC_KEY_ID']): bad.append('ASC_KEY_ID の形が違います(英大文字と数字の10文字)')
if val['APPLE_TEAM_ID'] and not re.fullmatch(r'[A-Z0-9]{10}', val['APPLE_TEAM_ID']): bad.append('APPLE_TEAM_ID の形が違います(英大文字と数字の10文字)')
if val['ASC_ISSUER_ID'] and not re.fullmatch(r'[0-9a-fA-F-]{36}', val['ASC_ISSUER_ID']): bad.append('ASC_ISSUER_ID の形が違います(ハイフン入りの36文字)')
if val['ASC_KEY_P8'] and not ('-----BEGIN PRIVATE KEY-----' in val['ASC_KEY_P8'] and '-----END PRIVATE KEY-----' in val['ASC_KEY_P8']):
    bad.append('ASC_KEY_P8 に BEGIN の行から END の行までが入っていません')

def fail(msgs):
    for m in msgs: print(f'::error::{m}')
    sys.exit(1)
if bad: fail(bad)
try:
    now = int(time.time())
    token = jwt.encode({'iss': val['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 600, 'aud': 'appstoreconnect-v1'},
                       val['ASC_KEY_P8'], algorithm='ES256', headers={'kid': val['ASC_KEY_ID']})
except Exception as e:
    fail([f'ASC_KEY_P8 を鍵として読めません({type(e).__name__})'])

def get(path, **q):
    r = urllib.request.Request('https://api.appstoreconnect.apple.com/v1/' + path + '?' + urllib.parse.urlencode(q),
                               headers={'Authorization': 'Bearer ' + token})
    try:
        return json.load(urllib.request.urlopen(r, timeout=60))['data']
    except urllib.error.HTTPError as e:
        try: why = json.load(e)['errors'][0]['code']
        except Exception: why = ''
        fail([f'App Store Connect が {path} を断りました(HTTP {e.code} {why})。401は鍵かIDの間違い、403は権限か契約への同意不足が考えられます'])

ids = [d for d in get('bundleIds', **{'filter[identifier]': BUNDLE}) if d['attributes']['identifier'] == BUNDLE]
apps = get('apps', **{'filter[bundleId]': BUNDLE})
if not ids: bad.append(f'Bundle ID {BUNDLE} が登録されていません')
elif ids[0]['attributes'].get('seedId') not in (None, val['APPLE_TEAM_ID']): bad.append('APPLE_TEAM_ID が、登録したBundle IDのチームと違います')
if not apps: bad.append(f'App Store Connect に {BUNDLE} のアプリがありません')
if bad: fail(bad)
print('鍵、Bundle ID、アプリの登録を確かめました。アプリ名:', apps[0]['attributes']['name'])
