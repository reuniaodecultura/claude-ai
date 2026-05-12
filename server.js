#!/usr/bin/env node
const http = require('http');
const fs = require('path');
const { readFileSync } = require('fs');

const html = readFileSync(require('path').join(__dirname, 'src', 'dashboard.html'), 'utf8');
const PORT = process.env.PORT || 5678;

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/webhook/dashboard') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Not found. Use /webhook/dashboard' }));
  }
});

server.listen(PORT, () => {
  console.log(`Dashboard webhook running at http://localhost:${PORT}/webhook/dashboard`);
});
