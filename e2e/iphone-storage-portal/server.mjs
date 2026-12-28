// Serve only the frozen portal files. HTTPS mode needs a separately approved trial.
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createHash, timingSafeEqual } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { isIPv4 } from 'node:net';
import { resolve } from 'node:path';
import process from 'node:process';

const scripts = ['/index.html', '/portal.css', '/portal.mjs'];
const entries = new Map(scripts.map(path => [path, readFileSync(new URL('.' + path, import.meta.url))]));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const files = Object.fromEntries([...entries].map(([path, bytes]) => [path.slice(1), hash(bytes)]));
const buildDigest = hash(JSON.stringify(files));
const fullSha = /^[a-f0-9]{40}$/u;

function sourceIdentity() {
  const bundled = new URL('./build-manifest.json', import.meta.url);
  if (existsSync(bundled)) {
    const pinned = JSON.parse(readFileSync(bundled, 'utf8'));
    if (!fullSha.test(pinned.head) || !fullSha.test(pinned.tree) || pinned.buildDigest !== buildDigest ||
        JSON.stringify(pinned.files) !== JSON.stringify(files)) throw new Error('Bundle identity mismatch');
    return { head: pinned.head, tree: pinned.tree, verified: true };
  }
  const cwd = new URL('.', import.meta.url);
  const git = (...args) => execFileSync('git', args, { cwd }).toString().trim();
  const verified = [...entries].every(([path, bytes]) =>
    execFileSync('git', ['show', 'HEAD:e2e/iphone-storage-portal' + path], { cwd }).equals(bytes));
  return { head: git('rev-parse', 'HEAD'), tree: git('rev-parse', 'HEAD^{tree}'), verified };
}

const identity = sourceIdentity();
const limited = process.argv[2] === '--https';
const configuration = limited ? JSON.parse(readFileSync(resolve(process.argv[3]), 'utf8')) : null;
const loopbackPort = Number(process.argv[2] || 4313);
const origin = new URL(limited ? configuration.origin : 'http://127.0.0.1:' + loopbackPort);
const port = Number(origin.port || (limited ? 443 : 80));
const host = configuration?.bindHost ?? '127.0.0.1';
const deadline = limited ? Date.parse(configuration.expiresAt) : 0;
const mode = limited ? 'limited-https' : 'loopback-preview';
if (limited) {
  const privateBind = /^127\.0\.0\.1$|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./u;
  if (!identity.verified || configuration.origin !== origin.origin || origin.protocol !== 'https:' ||
      origin.username || origin.password || /(?:^|\.)github\.io$/u.test(origin.hostname) ||
      !isIPv4(host) || !privateBind.test(host) || !Number.isFinite(deadline) || deadline <= Date.now() ||
      deadline - Date.now() > 24 * 60 * 60 * 1000 ||
      !/^[a-zA-Z0-9_-]{20,64}$/u.test(configuration.challenge ?? '') ||
      !/^[a-zA-Z0-9_-]{24,128}$/u.test(configuration.accessPassword ?? '') ||
      configuration.head !== identity.head || configuration.tree !== identity.tree ||
      configuration.buildDigest !== buildDigest) throw new Error('Invalid trial origin, identity, access or expiry');
}
const accessHash = limited ? hash('Basic ' + Buffer.from('trial:' + configuration.accessPassword).toString('base64')) : '';
const manifest = {
  schema: 2, mode, origin: origin.origin, head: identity.head, tree: identity.tree, buildDigest,
  worktreeMatchesHead: identity.verified, files,
  ...(limited ? { expiresAt: new Date(deadline).toISOString(), challenge: configuration.challenge } : {}),
};
const types = { '/index.html': 'text/html', '/portal.css': 'text/css', '/portal.mjs': 'text/javascript', '/manifest.json': 'application/json' };
entries.set('/manifest.json', Buffer.from(JSON.stringify(manifest) + '\n'));

function handler(request, response) {
  if (request.headers.host !== origin.host) return response.writeHead(421).end();
  if (limited && Date.now() >= deadline) return response.writeHead(410, { 'Cache-Control': 'no-store' }).end();
  if (limited && !timingSafeEqual(Buffer.from(hash(request.headers.authorization ?? '')), Buffer.from(accessHash))) {
    return response.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Calculator Memo trial", charset="UTF-8"', 'Cache-Control': 'no-store' }).end();
  }
  const path = request.url === '/' ? '/index.html' : request.url;
  const bytes = entries.get(path);
  if (!bytes || !['GET', 'HEAD'].includes(request.method)) return response.writeHead(404).end();
  response.writeHead(200, {
    'Content-Type': types[path] + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  }).end(request.method === 'GET' ? bytes : undefined);
}

const server = limited ? createHttpsServer({
  key: readFileSync(resolve(configuration.keyFile)),
  cert: readFileSync(resolve(configuration.certFile)),
  minVersion: 'TLSv1.2',
}, handler) : createHttpServer(handler);
server.listen(port, host, () => process.stdout.write(mode + ': ' + origin.origin + '/\n'));
