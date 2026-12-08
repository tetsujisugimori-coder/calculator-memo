// Private loopback-only preview. Never mount this directory on the product origin.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';

const scripts = ['/index.html', '/portal.css', '/portal.mjs'];
const entries = new Map(scripts.map(path => [path, readFileSync(new URL('.' + path, import.meta.url))]));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, { cwd: new URL('.', import.meta.url), encoding: 'utf8' }).trim();
const files = Object.fromEntries([...entries].map(([path, bytes]) => [path.slice(1), hash(bytes)]));
const head = git('rev-parse', 'HEAD');
const tree = git('rev-parse', 'HEAD^{tree}');
const worktreeMatchesHead = [...entries].every(([path, bytes]) => {
  try {
    return execFileSync('git', ['show', 'HEAD:e2e/iphone-storage-portal' + path], {
      cwd: new URL('.', import.meta.url), stdio: ['ignore', 'pipe', 'ignore'],
    }).equals(bytes);
  } catch { return false; }
});
const manifest = { schema: 2, mode: 'loopback-preview', head, tree, buildDigest: hash(JSON.stringify(files)), worktreeMatchesHead, files };
const types = { '/index.html': 'text/html', '/portal.css': 'text/css', '/portal.mjs': 'text/javascript', '/manifest.json': 'application/json' };
entries.set('/manifest.json', Buffer.from(JSON.stringify(manifest) + '\n'));
const port = Number(process.argv[2] || 4313);
const host = '127.0.0.1';
const server = createServer((request, response) => {
  if (request.headers.host !== host + ':' + port) {
    response.writeHead(421).end();
    return;
  }
  const path = request.url === '/' ? '/index.html' : request.url;
  const bytes = entries.get(path);
  if (!bytes || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': types[path] + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self'; img-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Content-Type-Options': 'nosniff',
  }).end(request.method === 'GET' ? bytes : undefined);
});
server.listen(port, host, () => process.stdout.write('Loopback preview: http://' + host + ':' + port + '/\n'));
