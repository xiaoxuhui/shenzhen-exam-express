import json
import sqlite3
from unittest import TestCase, main
from http.client import HTTPConnection
from threading import Thread
from uuid import uuid4
from inbox import Intake, HTTPServer, PATH, SCHEMA, save, valid

catalog={'versions':['1.3.0','1.3.1'],'maxVariant':{'math-0-0':3}}
payload=dict(qid='math-0-0',variant=1,release='1.3.1',kind='answer',note='私下说明',nonce=str(uuid4()))

class InboxTest(TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:',check_same_thread=False)
        self.db.executescript(SCHEMA)
        self.addCleanup(self.db.close)
    def test_validate(self):
        self.assertTrue(valid(payload,catalog))
        for change in [dict(note='x'*121),dict(variant=True),dict(qid='unknown'),dict(name='test'),
                       dict(release='5.0.0'),dict(kind='unknown'),dict(nonce='x'),dict(variant=4),
                       dict(note='\ud800'),dict(note='\x00')]:
            self.assertFalse(valid({**payload,**change},catalog))
    def test_counts(self):
        self.assertEqual(save(self.db,payload,100),200)
        self.assertEqual(save(self.db,payload,101),200)
        self.assertEqual(save(self.db,dict(payload,note='另一个'),102),409)
        self.db.execute('UPDATE reports SET resolved=1')
        self.db.commit()
        self.assertEqual(save(self.db,dict(payload,nonce=str(uuid4())),103),200)
        self.assertEqual(self.db.execute('SELECT count,resolved FROM reports').fetchall(),[(2,0)])
        self.assertEqual(self.db.execute('SELECT count(*) FROM submissions').fetchone()[0],2)
        for i in range(98):
            self.assertEqual(save(self.db,dict(payload,nonce=str(uuid4())),104),200)
        self.assertEqual(save(self.db,dict(payload,nonce=str(uuid4())),105),429)
    def test_http(self):
        srv=HTTPServer(('127.0.0.1',0),Intake)
        srv.db,srv.catalog=self.db,catalog
        thread=Thread(target=srv.serve_forever,daemon=True)
        thread.start()
        self.addCleanup(srv.server_close)
        self.addCleanup(srv.shutdown)
        def request(method,origin,body=None,path=PATH):
            conn=HTTPConnection(*srv.server_address,timeout=3)
            conn.request(method,path,body,{'Origin':origin,'Content-Type':'application/json','Access-Control-Request-Method':'POST'})
            resp=conn.getresponse()
            self.assertNotIn('私下说明',resp.read().decode())
            conn.close()
            return resp
        for origin in ['https://38.47.238.74','https://appassets.androidplatform.net','https://xiaoxuhui.github.io']:
            self.assertEqual(request('OPTIONS',origin).status,204)
            r=request('POST',origin,json.dumps(payload))
            self.assertEqual(r.status,200)
            self.assertEqual(r.getheader('Access-Control-Allow-Origin'),origin)
        self.assertEqual(request('POST','https://bad.example',json.dumps(payload)).status,403)
        self.assertEqual(request('POST',origin,'x'*2049).status,413)
        self.assertEqual(request('POST',origin,'{}').status,400)
        self.assertEqual(request('POST',origin,'{}',PATH+'/other').status,403)
        self.assertGreaterEqual(request('GET',origin).status,400)
        self.assertEqual(self.db.execute('SELECT count FROM reports').fetchall(),[(1,)])

if __name__=='__main__':
    main()
