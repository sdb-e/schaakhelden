// Mini-webserver zodat de tablet het spel kan openen via het thuisnetwerk.
// Starten:  node server.js   ->  open op de tablet: http://<ip-van-deze-pc>:8123
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8123;
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json',
};

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Niet gevonden'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log('Schaakhelden draait! Open op deze pc:  http://localhost:' + PORT);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const nic of list) {
      if (nic.family === 'IPv4' && !nic.internal) {
        console.log('Op de tablet (zelfde wifi):        http://' + nic.address + ':' + PORT);
      }
    }
  }
});
