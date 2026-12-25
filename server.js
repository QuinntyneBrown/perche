// Static development server. Only serve application assets, even when run from the repo root.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = {
  html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2'
};
const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  const path = request.url === '/' ? '/index.html' : request.url.split('?')[0];
  const match = /^\/(?:fonts\/)?[\w-]+\.(html|css|js|svg|png|woff2)$/.exec(path);
  if (match && request.method === 'GET') {
    try {
      const file = await readFile(new URL('./web' + path, import.meta.url));
      response.writeHead(200, { 'Content-Type': types[match[1]], 'Cache-Control': 'no-store' });
      return response.end(file);
    } catch { /* Missing asset */ }
  }
  response.writeHead(404).end();
}).listen(port, '127.0.0.1', () => console.log('perche running at http://127.0.0.1:' + port));
