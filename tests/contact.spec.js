// Acceptance Test
// Traces to: L2-031 through L2-033, L2-014, L2-015, L2-017 through L2-019
// Description: Carry a confirmed summary to the contact page and send it only after Send.
import { expect, test } from './fixtures.js';
import { accessible, clipboard, layout, widths } from './device.js';
import { InterviewPage } from './pages/interview.js';
import { PlanPage, ContactPage } from './pages/site.js';

const offer = (context, status, email = '') => context.route('**/offer.js', route => route.fulfill({
  contentType: 'text/javascript', body: `export const offer = ${JSON.stringify({ status, email })};` }));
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

// AC: 031.3
test('L2-031: a repository without settings offers no help and the form is closed', async ({ interview, plan, contact }) => {
  await interview.settle();
  await plan.openPlan.click();
  await expect(interview.body).not.toContainText(/Quinn|new projects/);
  await contact.open();
  await expect(contact.heading).toHaveText('This form isn’t open.');
  await expect(contact.fields).toHaveCount(0);
});

// AC: 031.1 031.2
test('L2-031: an open offer appears only on the plan and a paused one has no button', async ({ context, interview, plan }) => {
  await offer(context, 'open');
  await interview.settle();
  await expect(interview.body).not.toContainText('Quinn');
  await plan.openPlan.click();
  await expect(plan.title('Want help building this?')).toBeVisible();
  await expect(plan.talk).toHaveCount(1);
  await context.unroute('**/offer.js');
  await offer(context, 'paused');
  const other = await context.newPage();
  await new InterviewPage(other).settle();
  const paused = new PlanPage(other);
  await paused.openPlan.click();
  await expect(paused.text('Not taking new projects right now')).toBeVisible();
  await expect(paused.button('Talk to Quinn')).toHaveCount(0);
  const closed = new ContactPage(other);
  await closed.open();
  await expect(closed.heading).toHaveText('Not taking new projects right now.');
});

// AC: 032.1 032.2 033.1 033.2 033.4 033.5
test('L2-032, L2-033: the summary crosses tabs privately and is sent once, after Send', async ({ page, context, interview, plan }) => {
  await offer(context, 'open', 'help@example.com');
  const marker = 'private-marker <b>&amp;</b>';
  const requests = watch(context);
  const urls = [];
  context.on('request', r => urls.push(r.url() + (r.postData() || '')));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const bodies = await api(context, async () => { await gate; return { status: 200, json: { sent: true } }; });
  await interview.settle({ idea: marker });
  await plan.openPlan.click();
  const form = await plan.contactVia(() => plan.talk.press('Enter'));
  await expect(form.summary).toHaveValue(/Draft\nprivate-marker <b>&amp;<\/b>[\s\S]*Decided/);
  await expect(form.markup).toHaveCount(0);
  await expect(form.text('This goes to Quinn by email so he can reply to you. The interview itself stays on your device.')).toBeVisible();
  await expect(form.navigation).toHaveCount(0);
  await form.email.fill('ada@example.org');
  await form.person.fill('Ada private-marker');
  await expect(form.send).toHaveCount(1);
  await expect(form.person).toHaveValue('Ada private-marker');
  expect(requests).toHaveLength(0);
  expect(urls.join()).not.toContain('private-marker');
  expect(await form.page.evaluate(() => JSON.stringify([location.href, history.state, { ...localStorage }, { ...sessionStorage }, document.cookie])))
    .not.toContain('private-marker');
  await form.send.click();
  await expect(form.button('Sending…')).toBeDisabled();
  await form.email.press('Enter');
  await expect.poll(() => bodies.length).toBe(1);
  release();
  await expect(form.heading).toBeFocused();
  await expect(form.main).toContainText('Sent.');
  await expect(form.main).toContainText('Quinn will reply to ada@example.org.');
  expect(requests).toHaveLength(1);
  expect(new URL(requests[0].url()).origin).toBe(new URL(page.url()).origin);
  expect(bodies[0]).toMatchObject({ email: 'ada@example.org', name: 'Ada private-marker', website: '' });
  expect(bodies[0].summary).toContain(marker);
  expect(bodies[0].elapsed).toBeGreaterThanOrEqual(2000);
  // The interview page is unchanged and still blocks connections.
  await expect(plan.title('Build it one stage at a time.')).toBeVisible();
  await expect(page.evaluate(() => fetch('/api/contact').then(() => 'sent', () => 'blocked'))).resolves.toBe('blocked');
});

// AC: 032.3
test('L2-032: messages from other windows are ignored', async ({ context, page, interview, plan, contact }) => {
  await offer(context, 'open');
  await interview.settle({ idea: 'private-marker' });
  await plan.openPlan.click();
  const leaked = await page.evaluate(async () => {
    const seen = [];
    addEventListener('message', e => seen.push(e.data));
    postMessage('perche:ready', '*');
    await new Promise(resolve => setTimeout(resolve, 200));
    return JSON.stringify(seen);
  });
  expect(leaked).not.toContain('private-marker');
  await contact.open();
  await page.evaluate(() => new Promise(resolve => {
    addEventListener('message', () => resolve(), { once: true });
    postMessage({ perche: 'summary', text: 'forged' }, '*');
  }));
  await expect(contact.summary).toHaveValue('');
});

// AC: 032.4
test('L2-032: a blocked tab leaves a link and an empty form still sends', async ({ context, page, interview, plan }) => {
  await offer(context, 'open');
  await page.addInitScript(() => { window.open = () => null; });
  await clipboard(page);
  await interview.settle();
  await plan.openPlan.click();
  await plan.talk.click();
  const link = plan.contactLink;
  await expect(link).toBeFocused();
  const form = await plan.contactVia(() => link.click());
  await expect(form.summary).toHaveValue('');
  await form.fill('ada@example.org', '', 'Pasted');
  await form.send.click();
  // The local server runs the same checks as the deployed API.
  await expect(form.heading).toHaveText('Sent.');
});

// AC: 033.3
test('L2-033: invalid fields explain the fix and send nothing', async ({ context, contact }) => {
  await offer(context, 'open');
  const bodies = await api(context);
  await contact.open();
  await contact.person.fill('Ada');
  for (const value of ['', 'ada', 'ada@example', 'a@b.co, c@d.co']) {
    await contact.email.fill(value);
    await contact.send.click();
    await expect(contact.email).toBeFocused();
    await expect(contact.email).toHaveAttribute('aria-invalid', 'true');
    await expect(contact.email).toHaveAccessibleDescription(/name@example\.com/);
  }
  await expect(contact.person).toHaveValue('Ada');
  await contact.email.fill('ada@example.org');
  await expect(contact.alert).toHaveCount(0);
  await contact.summary.fill('a'.repeat(60001));
  await contact.send.click();
  await expect(contact.summary).toBeFocused();
  await expect(contact.summary).toHaveAccessibleDescription(/60,000/);
  expect(bodies).toHaveLength(0);
});

// AC: 033.6 033.7
test('L2-033: a failure keeps every field, and Remove leaves the summary out', async ({ context, contact }) => {
  await offer(context, 'open', 'help@example.com');
  const bodies = await api(context, n => n < 3 ? { status: 502, json: { error: 'failed' } } : { status: 200, json: { sent: true } });
  await contact.open();
  await contact.person.fill('Ada');
  await contact.email.fill(' ada@example.org ');
  await contact.summary.fill('Line one\nLine two');
  await contact.send.click();
  await expect(contact.alert).toContainText('Your message wasn’t sent.');
  await expect(contact.fallback).toHaveAttribute('href', 'mailto:help@example.com');
  await expect(contact.email).toHaveValue('ada@example.org');
  await expect(contact.person).toHaveValue('Ada');
  await expect(contact.summary).toHaveValue('Line one\nLine two');
  await expect(contact.button('Try again')).toBeFocused();
  await contact.button('Try again').click();
  await expect.poll(() => bodies.length).toBe(2);
  expect(bodies[1].id).toBe(bodies[0].id);
  await expect(contact.button('Try again')).toBeEnabled();
  await contact.button('Remove').click();
  await expect(contact.summary).toHaveCount(0);
  await contact.button('Put it back').click();
  await expect(contact.summary).toHaveValue('Line one\nLine two');
  await contact.button('Remove').click();
  await contact.button(/Try again|Send to Quinn/).click();
  await expect(contact.heading).toHaveText('Sent.');
  expect(bodies[2].summary).toBe('');
  expect(bodies[2].id).not.toBe(bodies[0].id);
});

// AC: 017.1 019.3
test('L2-017–019: the contact page fits every width and meets accessibility checks', async ({ context, page, contact }) => {
  await offer(context, 'open', 'help@example.com');
  await api(context, { status: 503, json: {} });
  await contact.open();
  await expect(contact.heading).toHaveText('Talk to Quinn.');
  await contact.summary.fill('a'.repeat(3000));
  await contact.email.fill('ada@example.org');
  await contact.send.click();
  await expect(contact.alert).toBeVisible();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 812 });
    await layout(page, 'contact' + width);
  }
  await accessible(page);
  await contact.button('Use dark theme').click();
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  await accessible(page);
});

// AC: 017.1
test('L2-017: the offer leaves the header untouched', async ({ context, interview, plan }) => {
  await offer(context, 'open');
  await interview.settle();
  const icon = interview.helpIcon;
  const before = await icon.boundingBox();
  await plan.openPlan.click();
  expect(await icon.boundingBox()).toEqual(before);
  expect(await icon.evaluate(el => getComputedStyle(el).marginTop)).toBe('0px');
});
