#!/usr/bin/env python3
"""v12.1.64 — build portal/server/hisab_sheet_snapshot_v12164.json from an .xlsx export of the Hisab Kitab workbook.

The export is read as CMD through the Google Drive connector (read-only); this script only parses it (stdlib, no network).
Usage: python3 -I portal/scripts/snapshot_hisab_sheet_v12164.py <hisab.xlsx> <read_at_iso> <out.json>

Last-Row Law: each tab's balance is the running balance (column H) of its LAST row that carries an amount (dated or not) —
never H1, which is a SUM range that can stop short (Ankit: H1 ₹30,830.5 vs last row ₹34,830.5).
"""
import datetime
import hashlib
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
TABS = ['Anand', 'Ankit', 'Zahid', 'Shankar', 'Rakesh', 'Krishna', 'Sarwar', 'Ajit', 'Dev', 'Ranjeet', 'F134']
HISTORY_FROM = '2026-11-10'


def col_idx(ref):
    n = 0
    for ch in re.match(r'[A-Z]+', ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1


def load(path):
    z = zipfile.ZipFile(path)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
            ss.append(''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])))
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for s in wb.find('m:sheets', NS):
        tgt = rels[s.get('{%s}id' % NS['r'])].lstrip('/')
        tgt = tgt if tgt.startswith('xl/') else 'xl/' + tgt
        rows = {}
        for row in ET.fromstring(z.read(tgt)).iter('{%s}row' % NS['m']):
            vals = {}
            for c in row.findall('m:c', NS):
                t = c.get('t'); v = c.find('m:v', NS); txt = None
                if t == 's' and v is not None:
                    txt = ss[int(v.text)]
                elif t == 'inlineStr':
                    txt = ''.join(x.text or '' for x in c.iter('{%s}t' % NS['m']))
                elif v is not None:
                    txt = v.text
                if txt not in (None, ''):
                    vals[col_idx(c.get('r'))] = txt
            if vals:
                rows[int(row.get('r'))] = vals
        out[s.get('name')] = rows
    return out


def num(v):
    try:
        return round(float(str(v).replace(',', '').strip() or 0), 2)
    except ValueError:
        return 0.0


def ymd(v):
    try:
        f = float(v)
    except (TypeError, ValueError):
        return ''
    if not 30000 < f < 80000:
        return ''
    return (datetime.date(1899, 12, 30) + datetime.timedelta(days=int(f))).isoformat()


REF_RE = re.compile(r'\b((?:PSET|CSET|HK|HKF|EXP|CDR|NEW_|DUE_)[-A-Z0-9_]{4,40})\b')


def main():
    src, read_at, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    book = load(src)
    sha = hashlib.sha256(open(src, 'rb').read()).hexdigest()
    tabs = {}
    for tab in TABS:
        rows = book.get(tab) or {}
        entries = []
        last_amount_row = None
        for rn in sorted(rows):
            if rn < 3:
                continue
            r = rows[rn]
            d = ymd(r.get(0))
            recd, spent = num(r.get(5)), num(r.get(6))
            if recd > 0 or spent > 0:
                last_amount_row = (rn, d, num(r.get(7)))
            if not d or (recd <= 0 and spent <= 0):
                continue
            text = ' '.join(str(r.get(k, '')) for k in (4, 1))
            m = REF_RE.search(text)
            entries.append({'sheetRow': rn, 'ymd': d, 'recd': recd, 'spent': spent, 'balance': num(r.get(7)),
                            'fromTo': str(r.get(1, '')).strip()[:160], 'branch': str(r.get(2, '')).strip()[:160],
                            'category': str(r.get(3, '')).strip()[:80], 'narration': str(r.get(4, '')).strip()[:400],
                            'checked': str(r.get(8, '')).strip()[:24], 'portalRef': m.group(1) if m else ''})
        h1 = rows.get(1, {})
        tabs[tab] = {
            'lastRow': last_amount_row[0] if last_amount_row else None,
            'lastRowYmd': (last_amount_row[1] or None) if last_amount_row else None,
            'lastRowBalanceRs': last_amount_row[2] if last_amount_row else 0.0,
            'h1BalanceRs': num(h1.get(7)),
            'entryRows': len(entries),
            'history': [e for e in entries if e['ymd'] >= HISTORY_FROM]
        }
    snap = {
        'version': 'v12.1.64-hisab-sheet-snapshot',
        'workbookId': '113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78',
        'readVia': 'Google Drive connector as CMD (read-only .xlsx export)',
        'readAtIso': read_at,
        'exportSha256': sha,
        'cutoverDate': '2026-12-16',
        'historyFrom': HISTORY_FROM,
        'law': 'Balance = running balance of the last row that carries an amount (never H1)',
        'tabs': tabs
    }
    with open(out_path, 'w') as f:
        json.dump(snap, f, ensure_ascii=False, separators=(',', ':'))
    for t in TABS:
        x = tabs[t]
        print(f"{t:8} last R{x['lastRow']} {x['lastRowYmd']} bal {x['lastRowBalanceRs']:>12,.2f}  H1 {x['h1BalanceRs']:>12,.2f}  history {len(x['history'])}")
    print('sha256', sha[:16])


if __name__ == '__main__':
    main()
