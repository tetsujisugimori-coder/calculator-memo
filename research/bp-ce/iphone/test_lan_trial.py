import base64
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
import http.client
import json
from pathlib import Path
import socket
import ssl
import subprocess
import tempfile
import time
import unittest
from unittest.mock import patch
import lan_trial as trial

def openssl(base, *args):
    subprocess.run(['openssl',*args],cwd=base,check=True,capture_output=True)
@contextmanager
def tls_material():
    with tempfile.TemporaryDirectory() as p:
        base=Path(p)
        openssl(base,'req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=Disposable Fixture CA',
                '-keyout','CA.key','-out','CA.pem','-addext','basicConstraints=critical,CA:TRUE','-addext','keyUsage=critical,keyCertSign,cRLSign')
        openssl(base,'req','-new','-newkey','rsa:2048','-nodes','-subj','/CN=Disposable Fixture',
                '-keyout','leaf.key','-out','leaf.csr')
        (base/'ext').write_text('subjectAltName=IP:127.0.0.1\nbasicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n',encoding='ascii')
        openssl(base,'x509','-req','-in','leaf.csr','-CA','CA.pem','-CAkey','CA.key','-CAcreateserial','-days','1',
                '-out','leaf.pem','-extfile','ext')
        yield [str(base/name) for name in ['leaf.pem','leaf.key','CA.pem']],str(base/'CA.key')
def allocate(host='127.0.0.1'):
    with socket.socket() as sock:
        sock.bind((host, 0))
        return sock.getsockname()[1]
class SafetyTrial(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.keys = tls_material()
        cls.pem, cls.wrong_key = cls.keys.__enter__()
        cls.wire, cls.fp=trial.leaf_context(*cls.pem,'127.0.0.1')
        cls.client=ssl.create_default_context(cafile=cls.pem[2])
    @classmethod
    def tearDownClass(cls): cls.keys.__exit__(None,None,None)
    def test_fixed_bytes(self):
        a,h=trial.fixed_assets()
        self.assertEqual(len(a),3)
        self.assertEqual(trial.digest(trial.canonical(h)),trial.DIGEST)
    def test_reject_changed_fixed_bytes(self):
        with tempfile.TemporaryDirectory() as d:
            d=Path(d)
            for f in [*trial.FILES,'build-manifest.json']:
                d.joinpath(f).write_bytes((trial.HERE/'portal'/f).read_bytes())
            d.joinpath('index.html').write_text('wrong edition')
            self.assertRaises(ValueError,trial.fixed_assets,d)
    def test_private_invalid_guards(self):
        for ip in ['0.0.0.0','127.0.0.1','8.8.8.8','169.254.1.2','100.64.0.6','::1','192.168.0.400','']:
            with self.subTest(ip=ip), self.assertRaises(ValueError): trial.private(ip)
        self.assertEqual(trial.eligible('192.168.1.88','192.168.1.77'),('192.168.1.88','192.168.1.77'))
        self.assertRaises(ValueError,trial.eligible,'10.1.2.3','10.1.2.3')
    def test_reject_missing_owner_authorization_without_listener(self):
        with patch('sys.argv',['lan_trial.py','lan']), patch('builtins.input',return_value=''), patch.object(trial,'GuardedHTTP') as listener:
            self.assertEqual(trial.main(),2)
            listener.assert_not_called()
    def test_tls_valid_leaf_pinned(self): self.assertEqual(len(self.fp),64)
    def test_tls_wrong_ip_rejected(self):
        self.assertRaises(ssl.SSLCertVerificationError,trial.leaf_context,*self.pem,'127.0.0.2')
    def test_tls_wrong_ca_rejected(self):
        with tls_material() as (other, unused):
            self.assertRaises(ssl.SSLCertVerificationError,trial.leaf_context,self.pem[0],self.pem[1],other[2],'127.0.0.1')
    def test_tls_wrong_key_rejected(self):
        self.assertRaises(ssl.SSLError,trial.leaf_context,self.pem[0],self.wrong_key,self.pem[2],'127.0.0.1')
    def request(self, port, path, auth=None, host='127.0.0.1', method='GET', source=None):
        c=http.client.HTTPSConnection('127.0.0.1',port,context=self.client,timeout=2,source_address=source)
        headers={'Host':f'{host}:{port}'}
        if auth is not None: headers['Authorization']=auth
        try:
            c.request(method,path,headers=headers)
            r=c.getresponse()
            return r.status, r.read(), dict(r.getheaders())
        finally: c.close()
    @contextmanager
    def serve(self, seconds=2, approved='127.0.0.1'):
        port=allocate()
        asset, hashes=trial.fixed_assets()
        token='A'*24
        auth='Basic '+base64.b64encode(('trial:'+token).encode()).decode()
        with ThreadPoolExecutor() as pool:
            def run():
                with trial.GuardedHTTP(('127.0.0.1',port),approved,seconds,asset,hashes,self.wire,token,'B'*24) as server:
                    server.until_deadline()
            f=pool.submit(run); time.sleep(.06)
            yield port, auth, f
    def test_missing_or_wrong_password(self):
        with self.serve() as (p,a,_):
            self.assertEqual(self.request(p,'/')[0],401)
            self.assertEqual(self.request(p,'/','Basic invalid')[0],401)
    def test_reject_other_host(self):
        with self.serve() as (p,a,_): self.assertEqual(self.request(p,'/',a,host='bad.invalid')[0],421)
    def test_reject_nonapproved_client(self):
        with self.serve(approved='127.0.0.2') as (p,a,_):
            with self.assertRaises((OSError,ssl.SSLError)): self.request(p,'/',a)
            self.assertEqual(self.request(p,'/',a,source=('127.0.0.2',0))[0],200)
    def test_routes_no_filesystem_reads(self):
        with self.serve() as (p,a,_):
            for path in ['/unknown','/manifest.json?bad=1','/build-manifest.json','/../lan_trial.py','/index.html/','//index.html']:
                with self.subTest(route=path): self.assertEqual(self.request(p,path,a)[0],404)
    def test_manifest_matches_portal_protocol(self):
        with self.serve() as (p,a,_):
            self.assertEqual(self.request(p,'/',a)[1],trial.fixed_assets()[0]['index.html'])
            s,b,h=self.request(p,'/manifest.json',a); j=json.loads(b)
            self.assertEqual((s,j['origin'],j['head'],j['tree'],j['challenge']), (200,f'https://127.0.0.1:{p}',trial.HEAD,trial.TREE,'B'*24))
            self.assertEqual(j['mode'],'limited-https')
            self.assertEqual(j['buildDigest'],trial.DIGEST)
            self.assertEqual(h['Cache-Control'],'no-store')
            self.assertEqual(self.request(p,'/portal.mjs',a,method='HEAD')[:2],(200,b''))
    def test_auto_stop_closes_socket(self):
        with self.serve(seconds=.35) as (p,a,f):
            self.assertEqual(self.request(p,'/',a)[0],200)
            f.result(timeout=2)
            with self.assertRaises(ConnectionRefusedError): self.request(p,'/',a)
if __name__=='__main__': unittest.main(verbosity=2)
