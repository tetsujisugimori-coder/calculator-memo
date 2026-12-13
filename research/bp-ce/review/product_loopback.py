#!/usr/bin/env python3
"""Read-only static transport for a sealed Calc #152 build. Never exposes a LAN listener."""
from datetime import datetime,timezone
from hashlib import sha256
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json,mimetypes,socket
ROOT=Path(__file__).resolve().parent
PREFIX='/calculator-memo/'
def resolve_assets():
 p=json.loads((ROOT/'version.json').read_text(encoding='utf-8')); root=(ROOT/'calculator-memo').resolve()
 for k,v in {'head':'9b83e54c7c1096d6cf64d592e940e044aef60a76','tree':'2017d75f9ff391929f90145282801d2245fbd00a'}.items():
  if p.get(k)!=v: raise ValueError('wrong build base')
 sealed={}
 for f, expected in p['files'].items():
  target=(root/f).resolve()
  if not target.is_relative_to(root) or target.is_symlink(): raise ValueError('invalid asset name')
  body=target.read_bytes()
  if sha256(body).hexdigest()!=expected: raise ValueError('modified asset')
  sealed[f]=(body,mimetypes.guess_type(f)[0] or 'application/octet-stream')
 return p,sealed
class Trial(ThreadingHTTPServer):
 daemon_threads=True
 def server_bind(self):
  if hasattr(socket,'SO_EXCLUSIVEADDRUSE'): self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
  super().server_bind()
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):self.answer(True)
 def do_HEAD(self):self.answer(False)
 def log_message(self,*args):pass
 def answer(self,body):
  if self.headers.get('Host')!='127.0.0.1:'+str(self.server.server_port): return self.send_error(421,'loopback-only')
  path=urlsplit(self.path).path
  if path=='/':self.send_response(302);self.send_header('Location',PREFIX);self.send_header('Content-Length','0');self.end_headers();return
  if path=='/version.json':
   item=json.dumps({k:v for k,v in meta.items() if k!='files'},ensure_ascii=False).encode('utf-8'),'application/json'
  else:
   if not path.startswith(PREFIX):return self.send_error(404)
   item=sealed.get(path[len(PREFIX):] or 'index.html')
  if not item:return self.send_error(404)
  data,kind=item
  self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');self.end_headers()
  if body:self.wfile.write(data)
if __name__=='__main__':
 meta,sealed=resolve_assets()
 with Trial(('127.0.0.1',0),Handler) as run:
  print('Synthetic data only. Local product candidate #152. Use a fresh guest profile.',flush=True)
  print('http://127.0.0.1:'+str(run.server_port)+PREFIX+' ; Ctrl+C to stop',flush=True)
  try:run.serve_forever()
  except KeyboardInterrupt:pass
