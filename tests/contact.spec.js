// Acceptance Test
// Traces to: L2-031 through L2-033, L2-014, L2-015, L2-017 through L2-019
// Description: Carry a confirmed summary to the contact page and send it only after Send.
import { expect, test } from '@playwright/test';
import { accessible, button, clipboard, device, layout, settle, widths } from './device.js';

const offer = (context, status, email = '') => context.route('**/offer.js', route => route.fulfill({
  contentType: 'text/javascript', body: `export const offer = ${JSON.stringify({ status, email })};` }));
const email = page => page.getByLabel('Email');
const person = page => page.getByLabel('Name (optional)');
const summary = page => page.getByLabel('What you’ll send');
const send = page => button(page, 'Send to Quinn');
const heading = page => page.getByRole('heading', { level: 1 });
const watch = target => {
  const posts = [];
  target.on('request', r => { if (!/\.(js|css|svg|png|woff2|html)$|\/$/.test(new URL(r.url()).pathname)) posts.push(r); });
  return posts;
};
async function api(context, reply = { status: 200, json: { sent: true } }) {
  const bodies = [];
  await context.route('**/api/contact', async route => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill(typeof reply === 'function' ? await reply(bodies.length) : reply);
  });
  return bodies;
}

test('L2-031: a repository without settings offers no help and the form is closed', async ({ page }) => {
  await settle(page);
  await button(page, 'Get a build plan').click();
  await expect(page.locator('body')).not.toContainText(/Quinn|new projects/);
  await page.goto('/contact.html');
  await expect(heading(page)).toHaveText('This form isn’t open.');
  await expect(page.getByRole('textbox')).toHaveCount(0);
});

test('L2-031: an open offer appears only on the plan and a paused one has no button', async ({ page, context }) => {
  await offer(context, 'open');
  await settle(page);
  await expect(page.locator('body')).not.toContainText('Quinn');
  await button(page, 'Get a build plan').click();
  await expect(page.getByRole('heading', { name: 'Want help building this?' })).toBeVisible();
  await expect(button(page, 'Talk to Quinn')).toHaveCount(1);
  await context.unroute('**/offer.js');
  await offer(context, 'paused');
  const other = await context.newPage();
  await settle(other);
  await button(other, 'Get a build plan').click();
  await expect(other.getByText('Not taking new projects right now')).toBeVisible();
  await expect(button(other, 'Talk to Quinn')).toHaveCount(0);
  await other.goto('/contact.html');
  await expect(heading(other)).toHaveText('Not taking new projects right now.');
});

test('L2-032, L2-033: the summary crosses tabs privately and is sent once, after Send', async ({ page, context }) => {
  await offer(context, 'open', 'help@example.com');
  const marker = 'private-marker <b>&amp;</b>';
  const requests = watch(context);
  const urls = [];
  context.on('request', r => urls.push(r.url() + (r.postData() || '')));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const bodies = await api(context, async () => { await gate; return { status: 200, json: { sent: true } }; });
  await settle(page, { idea: marker });
  await button(page, 'Get a build plan').click();
  const [form] = await Promise.all([context.waitForEvent('page'), button(page, 'Talk to Quinn').press('Enter')]);
  await expect(summary(form)).toHaveValue(/Draft\nprivate-marker <b>&amp;<\/b>[\s\S]*Decided/);
  await expect(form.locator('main b')).toHaveCount(0);
  await expect(form.getByText('This goes to Quinn by email so he can reply to you. The interview itself stays on your device.')).toBeVisible();
  await expect(form.getByRole('navigation').getByRole('link')).toHaveCount(0);
  await email(form).fill('ada@example.org');
  await person(form).fill('Ada private-marker');
  await form.waitForTimeout(100);
  expect(requests).toHaveLength(0);
  expect(urls.join()).not.toContain('private-marker');
  expect(await form.evaluate(() => JSON.stringify([location.href, history.state, { ...localStorage }, { ...sessionStorage }, document.cookie])))
    .not.toContain('private-marker');
  await send(form).click();
  await expect(button(form, 'Sending…')).toBeDisabled();
  await email(form).press('Enter');
  await expect.poll(() => bodies.length).toBe(1);
  release();
  await expect(heading(form)).toBeFocused();
  await expect(form.locator('main')).toContainText('Sent.');
  await expect(form.locator('main')).toContainText('Quinn will reply to ada@example.org.');
  expect(requests).toHaveLength(1);
  expect(new URL(requests[0].url()).origin).toBe(new URL(page.url()).origin);
  expect(bodies[0]).toMatchObject({ email: 'ada@example.org', name: 'Ada private-marker', website: '' });
  expect(bodies[0].summary).toContain(marker);
  expect(bodies[0].elapsed).toBeGreaterThanOrEqual(2000);
  // The interview page is unchanged and still blocks connections.
  await expect(page.getByRole('heading', { name: 'Build it one stage at a time.' })).toBeVisible();
  await expect(page.evaluate(() => fetch('/api/contact').then(() => 'sent', () => 'blocked'))).resolves.toBe('blocked');
});

test('L2-032: messages from other windows are ignored', async ({ page, context }) => {
  await offer(context, 'open');
  await settle(page, { idea: 'private-marker' });
  await button(page, 'Get a build plan').click();
  const leaked = await page.evaluate(async () => {
    const seen = [];
    addEventListener('message', e => seen.push(e.data));
    postMessage('perche:ready', '*');
    await new Promise(resolve => setTimeout(resolve, 200));
    return JSON.stringify(seen);
  });
  expect(leaked).not.toContain('private-marker');
  await page.goto('/contact.html');
  await page.evaluate(() => postMessage({ perche: 'summary', text: 'forged' }, '*'));
  await page.waitForTimeout(100);
  await expect(summary(page)).toHaveValue('');
});

test('L2-032: a blocked tab leaves a link and an empty form still sends', async ({ page, context }) => {
  await offer(context, 'open');
  await page.addInitScript(() => { window.open = () => null; });
  await clipboard(page);
  await settle(page);
  await button(page, 'Get a build plan').click();
  await button(page, 'Talk to Quinn').click();
  const link = page.getByRole('link', { name: 'Open the contact page' });
  await expect(link).toBeFocused();
  const [form] = await Promise.all([context.waitForEvent('page'), link.click()]);
  await expect(summary(form)).toHaveValue('');
  await summary(form).fill('Pasted');
  await email(form).fill('ada@example.org');
  await send(form).click();
  // The local server runs the same checks as the deployed API.
  await expect(heading(form)).toHaveText('Sent.');
});

test('L2-033: invalid fields explain the fix and send nothing', async ({ page, context }) => {
  await offer(context, 'open');
  const bodies = await api(context);
  await page.goto('/contact.html');
  await person(page).fill('Ada');
  for (const value of ['', 'ada', 'ada@example', 'a@b.co, c@d.co']) {
    await email(page).fill(value);
    await send(page).click();
    await expect(email(page)).toBeFocused();
    await expect(email(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(email(page)).toHaveAccessibleDescription(/name@example\.com/);
  }
  await expect(person(page)).toHaveValue('Ada');
  await email(page).fill('ada@example.org');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await summary(page).fill('a'.repeat(60001));
  await send(page).click();
  await expect(summary(page)).toBeFocused();
  await expect(summary(page)).toHaveAccessibleDescription(/60,000/);
  expect(bodies).toHaveLength(0);
});

test('L2-033: a failure keeps every field, and Remove leaves the summary out', async ({ page, context }) => {
  await offer(context, 'open', 'help@example.com');
  const bodies = await api(context, n => n < 3 ? { status: 502, json: { error: 'failed' } } : { status: 200, json: { sent: true } });
  await page.goto('/contact.html');
  await email(page).fill(' ada@example.org ');
  await summary(page).fill('Line one\nLine two');
  await send(page).click();
  await expect(page.getByRole('alert')).toContainText('Your message wasn’t sent.');
  await expect(page.getByRole('link', { name: 'help@example.com' })).toHaveAttribute('href', 'mailto:help@example.com');
  await expect(email(page)).toHaveValue('ada@example.org');
  await expect(summary(page)).toHaveValue('Line one\nLine two');
  await expect(button(page, 'Try again')).toBeFocused();
  await button(page, 'Try again').click();
  await expect.poll(() => bodies.length).toBe(2);
  expect(bodies[1].id).toBe(bodies[0].id);
  await expect(button(page, 'Try again')).toBeEnabled();
  await button(page, 'Remove').click();
  await expect(summary(page)).toHaveCount(0);
  await button(page, 'Put it back').click();
  await expect(summary(page)).toHaveValue('Line one\nLine two');
  await button(page, 'Remove').click();
  await button(page, /Try again|Send to Quinn/).click();
  await expect(heading(page)).toHaveText('Sent.');
  expect(bodies[2].summary).toBe('');
  expect(bodies[2].id).not.toBe(bodies[0].id);
});

test('L2-017–019: the contact page fits every width and meets accessibility checks', async ({ page, context }) => {
  await offer(context, 'open', 'help@example.com');
  await api(context, { status: 503, json: {} });
  await page.goto('/contact.html');
  await expect(heading(page)).toHaveText('Talk to Quinn.');
  await summary(page).fill('a'.repeat(3000));
  await email(page).fill('ada@example.org');
  await send(page).click();
  await expect(page.getByRole('alert')).toBeVisible();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 812 });
    await layout(page, 'contact' + width);
  }
  await accessible(page);
  await button(page, 'Use dark theme').click();
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  await accessible(page);
});

test('L2-017: the offer leaves the header untouched', async ({ page, context }) => {
  await offer(context, 'open');
  await settle(page);
  const icon = page.locator('header .icon.help');
  const before = await icon.boundingBox();
  await button(page, 'Get a build plan').click();
  expect(await icon.boundingBox()).toEqual(before);
  expect(await icon.evaluate(el => getComputedStyle(el).marginTop)).toBe('0px');
});
