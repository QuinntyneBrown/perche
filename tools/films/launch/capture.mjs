// Click through the running app and keep one 2x full-page still per state, with the
// position of every control used. The film moves a pointer between these real screens.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const out = '.cache/launch/shots/';
mkdirSync(out, { recursive: true });
const port = process.env.PORT || '4187';
const server = spawn('node', ['server.js'], { env: { ...process.env, PORT: port, PERCHE_OFFER: 'open' }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('exit', () => reject(Error('Port ' + port))); });
const browser = await chromium.launch();
const shots = {};
try {
  const context = await browser.newContext({ viewport: { width: 1120, height: 760 }, deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: 'light' });
  // Only the model and clipboard are scripted. Everything on screen is the product.
  await context.addInitScript(() => {
    const ask = (id, title, question, challenge, recommendation) => ({ id, title, question, challenge, recommendation, dependsOn: [] });
    const turns = [
      { decisions: [
        ask('who', 'First audience', 'Who will you reach first?', 'A narrow group makes a quick test possible.', 'Start with five local café owners.'),
        ask('what', 'Success signal', 'What would count as demand?', 'A compliment is easy. A commitment tells you more.', 'Three paid deposits.'),
        ask('cost', 'Pilot price', 'What would you charge?', 'Test willingness to pay before building the tool.', 'Offer a $40 pilot.')
      ], summary: '', assumptions: [] },
      { decisions: [], summary: 'Test a $40 booking pilot with five local café owners before building the full tool.',
        assumptions: [{ claim: 'Café owners will pay before the tool is built.', test: 'Ask five owners for a deposit and count the commitments.' }] }
    ];
    Object.defineProperty(window, 'LanguageModel', { value: { availability: async () => 'available',
      create: async () => ({ destroy() {}, prompt: async () => JSON.stringify({ retire: [], clarify: [], ...turns.shift() }) }) } });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } });
  });
  const page = await context.newPage();
  const shoot = async (name, target, targets = {}) => {
    await target.evaluate(() => document.fonts.ready);
    const boxes = {};
    for (const [key, locator] of Object.entries(targets)) {
      const b = await locator.boundingBox();
      const y = await target.evaluate(() => scrollY);
      boxes[key] = [b.x, b.y + y, b.width, b.height];
    }
    await target.screenshot({ path: out + name + '.png', fullPage: true, animations: 'disabled', caret: 'hide' });
    shots[name] = { height: await target.evaluate(() => document.documentElement.scrollHeight), boxes };
  };
  const button = (target, name) => target.getByRole('button', { name, exact: true });

  await page.goto(`http://127.0.0.1:${port}/`);
  await page.getByRole('textbox', { name: 'Your draft' }).fill('A booking tool for local cafés. Cut the Saturday morning queue.');
  await button(page, 'Start the interview').click();
  for (const box of await page.getByRole('textbox').all()) await box.fill('yes');
  await button(page, 'Send answers').click();
  await button(page, 'Yes, confirm this').click();
  await page.getByRole('heading', { name: 'That’s settled.' }).waitFor();
  await shoot('settled', page, { plan: button(page, 'Get a build plan'), title: page.locator('h1') });
  await button(page, 'Get a build plan').click();

  const titles = ['Requirements', 'Design', 'Slices', 'Build one slice', 'Review before launch'];
  const steps = () => Object.fromEntries(titles.map((title, i) => ['step' + i, page.getByRole('button', { name: new RegExp(title) })]));
  for (let i = 0; i < 5; i++) {
    await shoot('plan' + i, page, { copy: button(page, 'Copy prompt'), before: page.locator('.before'), prompt: page.locator('.step textarea'), ...steps() });
    shots['prompt' + i] = { title: titles[i], text: await page.locator('.step textarea').inputValue() };
    await button(page, 'Copy prompt').click();
    await page.getByRole('button', { name: new RegExp(titles[i] + '.*Copied') }).waitFor();
    assert.equal(await page.evaluate(() => window.copied), shots['prompt' + i].text);
  }
  await shoot('plan5', page, { talk: button(page, 'Talk to Quinn'), before: page.locator('.before'), ...steps() });

  const [form] = await Promise.all([context.waitForEvent('page'), button(page, 'Talk to Quinn').click()]);
  const email = form.getByLabel('Email'), summary = form.getByLabel('What you’ll send');
  await form.waitForFunction(() => document.querySelector('#summary')?.value.includes('café'));
  const fields = () => ({ email, name: form.getByLabel('Name (optional)'), send: button(form, 'Send to Quinn') });
  await shoot('form', form, { ...fields(), summary, remove: button(form, 'Remove') });
  const address = 'ada@example.org';
  for (let i = 1; i <= address.length; i++) { await email.fill(address.slice(0, i)); await shoot('email' + i, form); }
  const words = await summary.inputValue(), extra = '\n\nCould you help with the first slice?';
  assert(!words.includes(extra));
  for (let i = 4; i <= extra.length; i += 3) { await summary.fill(words + extra.slice(0, i)); await summary.evaluate((el) => { el.scrollTop = el.scrollHeight; }); await shoot('edit' + (i - 4) / 3, form); }
  await button(form, 'Remove').click();
  await shoot('removed', form, { back: button(form, 'Put it back'), ...fields() });
  await button(form, 'Put it back').click();
  await shoot('back', form, { ...fields(), summary });
  // Hold the reply so the sending state is on screen. The local server checks it but never emails it.
  let release; const gate = new Promise((resolve) => { release = resolve; });
  await form.route('**/api/contact', async (route) => { await gate; await route.continue(); });
  await button(form, 'Send to Quinn').click();
  await button(form, 'Sending…').waitFor();
  await shoot('sending', form);
  release();
  await form.getByRole('heading', { name: 'Sent.' }).waitFor();
  await shoot('sent', form, { title: form.locator('h1') });
  writeFileSync(out + 'shots.json', JSON.stringify(shots, null, 1));
  console.log(Object.keys(shots).length, 'states');
} finally { await browser.close(); server.kill(); }
