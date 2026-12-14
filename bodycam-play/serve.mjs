// BODYCAM offline server - serves THIS folder. 100% local, no internet.
// Run:  node serve.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;
const host = '127.0.0.1';
const basePort = 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm'
};

function openBrowser(url) {
  if (process.env.NO_OPEN_BROWSER === '1') return;
  if (process.platform === 'win32') {
    execFile('cmd.exe', ['/c', 'start', '', url], { windowsHide: true }, () => {});
  } else if (process.platform === 'darwin') {
    execFile('open', [url], () => {});
  } else {
    execFile('xdg-open', [url], () => {});
  }
}

function createServer() {
  return http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let decoded = '/';
    try { decoded = decodeURIComponent(rawUrl); } catch {
      res.writeHead(400); res.end('Bad Request'); return;
    }
    const relPath = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
    const target = path.resolve(rootDir, relPath);
    if (target !== rootDir && !target.startsWith(rootDir + path.sep)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    fs.stat(target, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found'); return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-store'
      });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(target).pipe(res);
    });
  });
}

function startOnPort(port) {
  const server = createServer();
  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && port < basePort + 15) { startOnPort(port + 1); return; }
    console.error('Failed to start server:', err);
    process.exit(1);
  });
  server.listen(port, host, () => {
    const url = `http://${host}:${port}/`;
    console.log('');
    console.log('====================================================');
    console.log(' BODYCAM OFFLINE (100% LOCAL - NO INTERNET)');
    console.log(` URL: ${url}`);
    console.log(' Ctrl+C یا بستن این پنجره = خروج');
    console.log('====================================================');
    console.log('');
    openBrowser(url);
  });
}

startOnPort(basePort);
