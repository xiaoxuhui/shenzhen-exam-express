"""Server-only inbox for the bundled game. No public listing or edit routes."""
import argparse
import json
import os
import re
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATABASE = Path('/var/lib/pengcheng-feedback/feedback.sqlite3')
ORIGINS = {'https://38.47.238.74', 'https://appassets.androidplatform.net',
           'https://xiaoxuhui.github.io'}
KINDS = {'answer','unclear','solution','media','scope','other'}
PATH = '/pengcheng/api/report'
SCHEMA = """
CREATE TABLE IF NOT EXISTS reports(
 id INTEGER PRIMARY KEY, qid TEXT NOT NULL, variant INTEGER NOT NULL,
 release TEXT NOT NULL, kind TEXT NOT NULL, count INTEGER NOT NULL,
 updated_at INTEGER NOT NULL, resolved INTEGER NOT NULL DEFAULT 0,
 UNIQUE(qid,variant,release,kind));
CREATE TABLE IF NOT EXISTS submissions(
 nonce TEXT PRIMARY KEY NOT NULL, report_id INTEGER NOT NULL REFERENCES reports(id),
 submitted INTEGER NOT NULL, note TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS note_lookup ON submissions(report_id,submitted);
CREATE INDEX IF NOT EXISTS by_time ON submissions(submitted);
"""

def valid(item, catalog):
    if type(item) is not dict or set(item) != {'qid','variant','release','kind','nonce','note'}:
        return False
    if not all(isinstance(item[k],str) for k in ('qid','kind','release','note','nonce')):
        return False
    variant, note = item['variant'], item['note']
    return (type(variant) is int and 0 <= variant <= catalog['maxVariant'].get(item['qid'],-1)
            and item['kind'] in KINDS and item['release'] in catalog['versions']
            and re.fullmatch(r'[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}',item['nonce'])
            and not re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff]', note)
            and len(note.encode('utf-16-le')) <= 240)

def save(db, item, now):
    key = tuple(item[k] for k in ('qid','variant','release','kind'))
    note = item['note'].strip()
    with db:
        db.execute('BEGIN IMMEDIATE')
        previous = db.execute('''SELECT qid,variant,release,kind,note FROM submissions
          JOIN reports ON reports.id=submissions.report_id WHERE nonce=?''',(item['nonce'],)).fetchone()
        if previous:
            return 200 if tuple(previous)==key+(note,) else 409
        if db.execute('SELECT count(*) FROM submissions WHERE submitted>?',(now-60,)).fetchone()[0] >= 100:
            return 429
        db.execute('''INSERT INTO reports(qid,variant,release,kind,count,updated_at)
           VALUES(?,?,?,?,1,?) ON CONFLICT(qid,variant,release,kind)
           DO UPDATE SET count=count+1, updated_at=excluded.updated_at,resolved=0''',key+(now,))
        rid=db.execute('SELECT id FROM reports WHERE qid=? AND variant=? AND release=? AND kind=?',key).fetchone()[0]
        db.execute('INSERT INTO submissions VALUES(?,?,?,?)',(item['nonce'],rid,now,note))
    return 200

class Intake(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def respond(self,status):
        body = b'' if status == 204 else (b'{"ok":true}' if status == 200 else b'{"ok":false}')
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        origin=self.headers.get('Origin')
        if origin in ORIGINS:
            self.send_header('Access-Control-Allow-Origin',origin)
            self.send_header('Vary','Origin')
            self.send_header('Access-Control-Allow-Methods','POST')
            self.send_header('Access-Control-Allow-Headers','Content-Type')
            self.send_header('Access-Control-Max-Age','300')
        if status != 204:
            self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        if body:
            self.wfile.write(body)

    def do_OPTIONS(self):
        if (self.path != PATH or self.headers.get('Origin') not in ORIGINS
                or self.headers.get('Access-Control-Request-Method')!='POST'):
            return self.respond(403)
        self.respond(204)

    def do_POST(self):
        if self.path!=PATH or self.headers.get('Origin') not in ORIGINS:
            return self.respond(403)
        if self.headers.get_content_type()!='application/json':
            return self.respond(415)
        length=self.headers.get('Content-Length','')
        if not re.fullmatch(r'[0-9]{1,5}',length) or int(length)>2048:
            return self.respond(413)
        try:
            item=json.loads(self.rfile.read(int(length)).decode('utf-8'))
            if not valid(item,self.server.catalog):
                return self.respond(400)
            status=save(self.server.db,item,int(time.time()))
        except (ValueError,RecursionError):
            status=400
        except sqlite3.Error:
            status=503
        self.respond(status)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('action',choices=['serve','list','all','show','resolve'])
    parser.add_argument('id',type=int,nargs='?')
    parser.add_argument('count',type=int,nargs='?')
    args=parser.parse_args()
    os.umask(0o077)
    if args.action=='serve':
        db=sqlite3.connect(DATABASE)
        db.executescript(SCHEMA)
        db.execute('PRAGMA foreign_keys=ON')
        with HTTPServer(('127.0.0.1',18741),Intake) as server:
            server.db=db
            server.catalog=json.loads((HERE/'catalog.json').read_text(encoding='utf-8'))
            server.serve_forever()
        return
    mode='rw' if args.action=='resolve' else 'ro'
    db=sqlite3.connect(DATABASE.as_uri()+'?mode='+mode,uri=True)
    db.row_factory=sqlite3.Row
    if args.action=='resolve':
        with db:
            if db.execute('UPDATE reports SET resolved=1 WHERE id=? AND count=? AND resolved=0',
                          (args.id,args.count)).rowcount!=1:
                raise SystemExit('Report changed or already closed')
        print('OK')
        return
    if args.action=='show':
        rows=db.execute("SELECT submitted,note FROM submissions WHERE report_id=? AND note<>'' ORDER BY submitted DESC LIMIT 30",(args.id,))
    else:
        condition='WHERE resolved=0' if args.action=='list' else ''
        rows=db.execute('SELECT * FROM reports '+condition+' ORDER BY updated_at DESC')
    print(json.dumps([dict(row) for row in rows],ensure_ascii=False))

if __name__=='__main__':
    main()
