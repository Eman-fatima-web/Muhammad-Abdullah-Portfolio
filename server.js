/**
 * Local development server (also works on any Node host such as Render / Railway / a VPS).
 *   npm install
 *   copy .env.example to .env and fill it in
 *   npm run dev      ->  http://localhost:3000
 * Serves the static site and exposes POST /api/contact (same code as the Netlify function).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handler } = require('./netlify/functions/contact.js');

/* tiny .env loader (no dotenv dependency) */
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* no .env file: rely on real environment variables */ }

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8' };
const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);

  if (url === '/api/contact') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 50000) req.destroy(); });
    req.on('end', async () => {
      const out = await handler({ httpMethod: req.method, headers: req.headers, body, isBase64Encoded: false });
      res.writeHead(out.statusCode, out.headers); res.end(out.body);
    });
    return;
  }

  let file = path.normalize(path.join(__dirname, url === '/' ? 'index.html' : url));
  const rel = path.relative(__dirname, file);
  const blocked = rel.startsWith('..') || /^(\.|node_modules|netlify|server\.js|package)/.test(rel);
  if (blocked || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, '404.html')));
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('Portfolio running on http://localhost:' + PORT));
