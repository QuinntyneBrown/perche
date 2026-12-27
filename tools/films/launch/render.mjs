// Draw the film frame by frame in Chromium.
//   node tools/films/launch/render.mjs --stills 1,2.5,9   writes single frames to .cache/launch/stills
//   node tools/films/launch/render.mjs                    encodes the finished MP4 and poster
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { extname, normalize } from 'node:path';

const cache = '.cache/launch/', out = 'docs/viddeos/build-plan/', fps = 30;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(request.url.split('?')[0]));
  try {
    if (!/^\/(web|tools\/films|docs\/viddeos|\.cache\/launch)\//.test(path)) throw Error('Outside');
    const body = await readFile('.' + path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(body);
  } catch { response.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}/tools/films/launch/film.html`;
async function open() {
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.error(m.text().slice(0, 600)); });
  page.on('pageerror', (e) => { console.error(e.stack); process.exit(1); });
  await page.goto(url);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 90000 });
  return { browser, page };
}
const grab = async (page, t, options) => { await page.evaluate((t) => renderAt(t), t); return page.screenshot(options); };

try {
  const stills = process.argv.indexOf('--stills'), folder = cache + (process.env.STILLS || 'stills');
  if (stills > 0) {
    mkdirSync(folder, { recursive: true });
    const { browser, page } = await open();
    console.log('three', await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL); }));
    for (const t of process.argv[stills + 1].split(',')) await grab(page, Number(t), { path: `${folder}/${Number(t).toFixed(2).padStart(6, '0')}.png` });
    await browser.close();
  } else {
    const { duration } = JSON.parse(readFileSync(out + 'timing.json')), total = Math.round(duration * fps), workers = Number(process.env.WORKERS || 5);
    const parts = Array.from({ length: workers }, (_, i) => [Math.round(total * i / workers), Math.round(total * (i + 1) / workers)]);
    await Promise.all(parts.map(async ([from, to], i) => {
      const { browser, page } = await open();
      const encoder = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-threads', '3', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${cache}part${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = from; f < to; f++) if (!encoder.stdin.write(await grab(page, f / fps, { type: 'jpeg', quality: 98 }))) await once(encoder.stdin, 'drain');
      encoder.stdin.end();
      const [code] = await once(encoder, 'close');
      if (code) throw Error('Encoder ' + code);
      if (i === workers - 1) await grab(page, duration - 1.2, { type: 'jpeg', quality: 91, path: out + 'poster.jpg' });
      await browser.close();
    }));
    writeFileSync(cache + 'parts.txt', parts.map((_, i) => `file part${i}.mp4\n`).join(''));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', cache + 'parts.txt', '-i', out + 'build-plan.mp3', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-metadata', 'title=Now build it', '-metadata', 'artist=perche', out + 'build-plan.mp4']);
    console.log(total, 'frames');
  }
} finally { server.close(); }
