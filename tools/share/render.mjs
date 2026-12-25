// Render the link preview card and site icon from the app's own artwork.
// Run from the repository root: node tools/share/render.mjs
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const web = new URL('../../web/', import.meta.url);
const read = name => readFile(new URL(name, web), 'utf8');
const [ui, logo, mark] = await Promise.all(['ui.js', 'logo-light.svg', 'mark.svg'].map(read));
const sketch = /const sketch = `(<svg[\s\S]*?<\/svg>)`/.exec(ui)[1];

// Some apps crop to a centered square, so keep the artwork inside the middle 630 pixels.
const card = `<style>
  body { margin: 0; height: 630px; background: #faf9f4; color: #205e49; --bulb: #ffd869;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 56px; }
  .sketch { width: 540px; }
  .logo svg { display: block; width: 500px; height: auto; }
</style>${sketch}<div class="logo">${logo}</div>`;
const icon = `<style>
  body { margin: 0; height: 180px; background: #faf9f4; display: grid; place-items: center; }
  svg { width: 140px; height: 140px; }
</style>${mark}`;

const browser = await chromium.launch();
for (const [name, width, height, content] of [
  ['share.png', 1200, 630, card], ['icon.png', 180, 180, icon]
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(content);
  await page.screenshot({ path: fileURLToPath(new URL(name, web)) });
}
await browser.close();
