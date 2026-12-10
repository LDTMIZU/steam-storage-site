// Local-only prototype server. No third-party packages required.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const pages = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/learn.html': 'learn.html',
  '/analyze.html': 'analyze.html',
  '/simulate.html': 'simulate.html',
  '/share.html': 'share.html',
  '/prototype.html': 'prototype.html',
  '/prototype-p01.html': 'prototype-versions/legacy-html/prototype-p01.html',
  '/prototype-p02.html': 'prototype-versions/legacy-html/prototype-p02.html',
  '/prototype-p03.html': 'prototype-p03.html'
};
const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript' };
http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (pathname === '/favicon.ico') { res.writeHead(204); return res.end(); }
  if (pages[pathname]) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    fs.createReadStream(path.join(__dirname, pages[pathname])).pipe(res);
    return;
  }
  const file = path.normalize(path.join(__dirname, pathname));
  const ext = path.extname(file).toLowerCase();
  if (file.startsWith(__dirname) && types[ext] && fs.existsSync(file)) {
    res.writeHead(200, { 'Content-Type': types[ext], 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
    return;
  }
  res.writeHead(404); res.end('Not found');
}).listen(4173, '127.0.0.1', () => console.log('Prototype: http://127.0.0.1:4173/prototype.html'));
