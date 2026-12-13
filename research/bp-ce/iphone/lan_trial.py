"""BX: opt-in, local-only server for verified PR #152 synthetic portal assets."""
import argparse
import base64
import hashlib
import hmac
import ipaddress
import json
import secrets
import socket
import ssl
import sys
import threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from time import monotonic

HERE = Path(__file__).resolve().parent
HEAD = '9b83e54c7c1096d6cf64d592e940e044aef60a76'
TREE = '2017d75f9ff391929f90145282801d2245fbd00a'
DIGEST = 'b3e2324ea18e1c902ba8cb6eb357811a7e4dcb990575cb37b22f01c7bad3608a'
PORT_PC, PORT_LAN = 18312, 18313
NETS = tuple(map(ipaddress.IPv4Network, ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16')))
FILES = {'index.html': 'text/html', 'portal.css': 'text/css', 'portal.mjs': 'text/javascript'}
def digest(b): return hashlib.sha256(b).hexdigest()
def canonical(x): return json.dumps(x, ensure_ascii=True, separators=(',', ':')).encode('ascii')
def private(value):
    ip = ipaddress.IPv4Address(value.strip())
    if not any(ip in net for net in NETS): raise ValueError('RFC1918 IPv4 only')
    return str(ip)
def eligible(host, client):
    host, client = private(host), private(client)
    if host == client: raise ValueError('Bind and approved iPhone must differ')
    return host, client
def leaf_context(cert, key, ca, host):
    s = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    s.minimum_version = ssl.TLSVersion.TLSv1_2
    if hasattr(ssl, "OP_NO_TICKET"): s.options |= ssl.OP_NO_TICKET
    if hasattr(s, "num_tickets"): s.num_tickets = 0
    s.load_cert_chain(cert, key)
    c = ssl.create_default_context(cafile=ca)
    c.hostname_checks_common_name = False
    ci, co, si, so = (ssl.MemoryBIO() for _ in range(4))
    peer = c.wrap_bio(ci, co, server_hostname=host)
    own = s.wrap_bio(si, so, server_side=True)
    complete = [False, False]
    for _ in range(25):
        for i, (side, outgoing, incoming) in enumerate(((peer, co, si), (own, so, ci))):
            if not complete[i]:
                try: side.do_handshake(); complete[i] = True
                except (ssl.SSLWantReadError, ssl.SSLWantWriteError): pass
            data = outgoing.read()
            if data: incoming.write(data)
        if all(complete):
            san = peer.getpeercert().get('subjectAltName', ())
            if not any(kind == 'IP Address' and ipaddress.ip_address(value) == ipaddress.ip_address(host) for kind, value in san):
                raise ValueError('certificate must contain exact bind address as IP SAN')
            return s, digest(peer.getpeercert(binary_form=True))
    raise ValueError('in-memory TLS preflight failed; no listener')
def fixed_assets(root=HERE/'portal'):
    p = json.loads((root/'build-manifest.json').read_text(encoding='utf-8'))
    objects = {path: (root/path).read_bytes() for path in FILES}
    hashed = {path: digest(data) for path, data in objects.items()}
    if (p.get('head'), p.get('tree'), p.get('buildDigest')) != (HEAD, TREE, DIGEST) or p.get('files') != hashed or digest(canonical(hashed)) != DIGEST:
        raise ValueError('fixed portal bytes mismatch; no listener')
    return objects, hashed
class GuardedHTTP(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False
    request_queue_size = 4
    def server_bind(self):
        if sys.platform.startswith('win') and hasattr(socket, 'SO_EXCLUSIVEADDRUSE'):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()
    def __init__(self, bind, approved_client, seconds, assets, hashes, tls=None, token=None, challenge=None):
        self.deadline = monotonic() + seconds
        self.expires = datetime.now(timezone.utc) + timedelta(seconds=seconds)
        self.host_header = '%s:%s' % bind
        self.origin = ('https://' if tls else 'http://') + self.host_header
        self.approved_client, self.tls = approved_client, tls
        self.auth = ('Basic ' + base64.b64encode(('trial:' + token).encode('ascii')).decode('ascii')) if token else None
        self.assets = dict(assets)
        self.capacity = threading.BoundedSemaphore(value=4)
        p = dict(schema=2, mode='limited-https' if tls else 'loopback-preview', origin=self.origin,
                 head=HEAD, tree=TREE, buildDigest=DIGEST, worktreeMatchesHead=True, files=hashes)
        if tls: p.update(expiresAt=self.expires.isoformat(timespec='seconds').replace('+00:00','Z'), challenge=challenge)
        self.assets['manifest.json'] = canonical(p)
        super().__init__(bind, Handler)
        self.timeout = min(.2, seconds)
    def verify_request(self, request, address):
        return monotonic() < self.deadline and address[0] == self.approved_client
    def process_request(self, request, address):
        if not self.capacity.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try: super().process_request(request, address)
        except BaseException:
            self.capacity.release()
            raise
    def process_request_thread(self, request, address):
        try:
            request.settimeout(max(.01, min(3, self.deadline - monotonic())))
            if self.tls: request = self.tls.wrap_socket(request, server_side=True)
            super().process_request_thread(request, address)
        except OSError: self.shutdown_request(request)
        finally: self.capacity.release()
    def until_deadline(self):
        while monotonic() < self.deadline:
            self.timeout = max(0, min(.2, self.deadline-monotonic()))
            self.handle_request()
class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args): pass
    def do_HEAD(self): self.answer(False)
    def do_GET(self): self.answer(True)
    def status(self, code, extra=None):
        self.send_response(code); self.send_header('Cache-Control', 'no-store')
        if extra:
            for k,v in extra.items(): self.send_header(k, v)
        self.send_header('Content-Length', '0'); self.end_headers()
    def answer(self, body):
        s = self.server
        if monotonic() >= s.deadline: return self.status(410)
        if self.headers.get('Host') != s.host_header: return self.status(421)
        if s.auth and not hmac.compare_digest(self.headers.get('Authorization','').encode('latin-1'), s.auth.encode('ascii')):
            return self.status(401, {'WWW-Authenticate': 'Basic realm="Calculator Memo synthetic trial", charset="UTF-8"'})
        # BaseHTTPRequestHandler canonicalizes paths that begin with //.
        # Apply the allowlist to the original request-target, not to that alias.
        raw = self.raw_requestline.split()
        target = raw[1] if len(raw) >= 2 else b''
        allowed = {b'/':'index.html', **{('/'+part).encode('ascii'):part for part in s.assets}}
        name = allowed.get(target)
        if name not in s.assets: return self.status(404)
        data = s.assets[name]
        self.send_response(200)
        self.send_header('Content-Type', FILES.get(name,'application/json')+'; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('Content-Security-Policy', "default-src 'self'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
        self.end_headers()
        if body: self.wfile.write(data)
def check(host):
    """Local bound-address reachability only; not Safari, remote path, process identity or firewall proof."""
    try:
        with socket.create_connection((host, PORT_LAN), timeout=2): pass
    except ConnectionRefusedError:
        print('REFUSED: local probe did not find a TCP listener on this exact endpoint.'); return 0
    except OSError:
        print('UNKNOWN: no positive closed-port observation; verify address/network/PC.'); return 2
    print('OPEN: this endpoint still accepts TCP; no claim about process identity.'); return 1
def prompt_pem(label):
    p = Path(input(label).strip().strip('"')).expanduser().resolve(strict=True)
    if not p.is_file() or p.is_relative_to(HERE): raise ValueError('PEM must be a file outside this kit; no secrets in delivered files')
    return str(p)
def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('mode', choices=('pc','lan','check'))
    p.add_argument('--minutes', type=int, default=30)
    a = p.parse_args()
    if not 1 <= a.minutes <= 1439: p.error('choose 1 to 1439 minutes')
    if a.mode == 'check': return check(private(input('Exact Windows private IPv4 used during the run: ')))
    assets, hashes = fixed_assets()
    host = client = '127.0.0.1'; tls = token = challenge = None
    port = PORT_PC
    if a.mode == 'lan':
        print('HOLD until the owner approves actual bind, approved phone, trust, interval and evidence channels.')
        if input('Owner approved this particular isolated run? Enter OWNER-APPROVED-LAN: ').strip() != 'OWNER-APPROVED-LAN':
            print('HOLD: not started.'); return 2
        host, client = eligible(input('Windows bind IPv4 (RFC1918): '), input('Approved iPhone IPv4 (RFC1918): '))
        cert = prompt_pem('Existing secured server certificate chain PEM: ')
        key = prompt_pem('Existing secured server leaf private key PEM: ')
        ca = prompt_pem('Existing approved CA certificate PEM (no private key): ')
        tls, fingerprint = leaf_context(cert, key, ca, host)
        print('Verified by local supplied trust anchor only. iPhone trust is not proven.')
        print('Leaf SHA-256: ' + fingerprint)
        if input('If the trust/profile/firewall/port conditions are already approved (no changes here), enter START: ').strip() != 'START':
            print('HOLD: not started.'); return 2
        port = PORT_LAN
        token, challenge = [secrets.token_urlsafe(24) for _ in range(2)]
    try:
        with GuardedHTTP((host, port), client, a.minutes*60, assets, hashes, tls, token, challenge) as s:
            print('Open: ' + s.origin + ('/#build=%s&head=%s&tree=%s&trial=%s' % (DIGEST, HEAD, TREE, challenge) if tls else '/'))
            if tls: print('Private one-time HTTP Basic login: trial / '+token)
            print('Stop: Ctrl+C in this window. Expires: '+s.expires.isoformat()+'; no production data.')
            s.until_deadline()
    except KeyboardInterrupt: pass
    finally: print('This process returned from the listener. Check the port separately.')
    return 0

if __name__ == '__main__':
    try: raise SystemExit(main())
    except (OSError, ValueError, EOFError) as e:
        print('HOLD: did not establish an approved verified trial ('+type(e).__name__+').'); raise SystemExit(2)
