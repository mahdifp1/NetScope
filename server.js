'use strict';
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const { join } = require('node:path');
const types = {
  'index.html': 'text/html; charset=utf-8',
  'measure.js': 'text/javascript',
  'app.js': 'text/javascript',
  'style.css': 'text/css',
  'logo.svg': 'image/svg+xml',
  'fonts/vazirmatn.woff2': 'font/woff2',
  'fonts/space-grotesk.woff2': 'font/woff2',
};
const files = new Map(
  Object.entries(types).map(([name, type]) => [
    '/' + name,
    { type, body: readFileSync(join(__dirname, 'docs', name)) },
  ]),
);
const data = randomBytes(4_000_000);

function createServer(allowed = process.env.UI_ORIGIN) {
  const server = http.createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store, no-transform');
    const fail = (code) => {
      res.writeHead(code);
      res.end();
    };
    const path = req.url.split('?')[0];
    const file = files.get(path === '/' ? '/index.html' : path);
    if (file && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': file.type });
      return res.end(file.body);
    }
    if (!['/__up', '/__down'].includes(path)) return fail(404);
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && origin !== 'http://' + host && origin !== 'https://' + host) {
      if (!allowed || origin !== allowed) return fail(403);
      res.setHeader('Access-Control-Allow-Origin', allowed);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Expose-Headers', 'cf-meta-upload-bytes');
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      return res.end();
    }
    if (path === '/__down' && req.method === 'GET') {
      const n = new URLSearchParams(req.url.split('?')[1]).get('bytes');
      if (!/^\d{1,7}$/.test(n) || +n > data.length) return fail(400);
      res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': +n });
      return res.end(data.subarray(0, +n));
    }
    if (path === '/__up' && req.method === 'POST') {
      if (Number(req.headers['content-length']) > 2_000_000) return fail(413);
      let count = 0;
      req.on('data', (chunk) => {
        count += chunk.length;
        if (count > 2_000_000 && !res.writableEnded) fail(413);
      });
      req.on('end', () => {
        if (res.writableEnded) return;
        res.writeHead(200, { 'cf-meta-upload-bytes': count });
        res.end();
      });
      return;
    }
    fail(405);
  });
  server.requestTimeout = 20000;
  server.headersTimeout = 10000;
  return server;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || '127.0.0.1';
  createServer().listen(port, host, () => console.log('NetScope at http://' + host + ':' + port));
}
module.exports = { createServer };
