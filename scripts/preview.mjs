// P4 website | Vincenzo Di Perna
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../dist');
const home = await fs.readFile(path.join(root, 'index.html'), 'utf8');
const base = home.match(/href="([^"]*)\/style\.css"/)[1];
const port = Number(process.argv[2] || 8080);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff': 'font/woff', '.bib': 'application/x-bibtex', '.xml': 'application/xml', '.txt': 'text/plain'
};

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname === base || (base && url.pathname === '/')) {
      response.writeHead(302, { Location: base + '/' }).end();
      return;
    }
    if (!url.pathname.startsWith(base + '/')) throw new Error('Outside the site');
    const name = decodeURIComponent(url.pathname.slice(base.length + 1));
    let file = path.resolve(root, name);
    if (file !== root && !file.startsWith(root + path.sep)) throw new Error('Outside dist');
    if ((await fs.stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
        return;
      }
      file = path.join(file, 'index.html');
    }
    const bytes = await fs.readFile(file);
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(bytes);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(await fs.readFile(path.join(root, '404.html')));
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + base + '/'));
