// Static development server. Only serve application assets, even when run from the repo root.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createReceiver, limits } from './api/enquiry.js';
import { publish } from './tools/offer.mjs';

const types = {
  html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2'
};
// Stand in for the deployed API. Check enquiries with the same code, but never email them.
const receive = createReceiver({
  settings: { SMTP_URL: 'none', CONTACT_TO: 'none', CONTACT_FROM: 'none' },
  async send({ messageId }) { console.log('Enquiry accepted but not emailed:', messageId); }
});
async function contact(request, response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= limits.bytes) chunks.push(chunk);
  }
  const reply = size > limits.bytes
    ? { status: 413, body: { error: 'size' } }
    : await receive({ type: request.headers['content-type'], body: Buffer.concat(chunks).toString() });
  response.writeHead(reply.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(reply.body));
}

const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  const path = request.url === '/' ? '/index.html' : request.url.split('?')[0];
  if (path === '/api/contact' && request.method === 'POST') return contact(request, response).catch(() => response.destroy());
  // Preview the offer locally with PERCHE_OFFER=open.
  if (path === '/offer.js' && process.env.PERCHE_OFFER) {
    response.writeHead(200, { 'Content-Type': types.js, 'Cache-Control': 'no-store' });
    return response.end(publish(process.env));
  }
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
