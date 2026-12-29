// Acceptance Test
// Traces to: L2-034, L2-035
// Description: Turn a valid enquiry into one plain text email and refuse bots, repeats and unsafe fields.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createReceiver, limits } from '../api/enquiry.js';

const env = { SMTP_URL: 'smtps://user:secret@mail.example', CONTACT_TO: 'inbox@example.com', CONTACT_FROM: 'perche@example.com' };
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const form = (over = {}) => ({ id: id(1), email: 'ada@example.org', name: 'Ada', summary: 'Lend tools', website: '', elapsed: 5000, ...over });
function setup({ settings = env, fail = 0, clock = { now: Date.UTC(2026, 0, 1, 12) } } = {}) {
  const sent = [], logged = [];
  const receive = createReceiver({
    settings, now: () => clock.now, log: (...args) => logged.push(args.join(' ')),
    async send(message) {
      if (fail-- > 0) throw Object.assign(Error('rejected ada@example.org by mail.example'), { code: 'EAUTH' });
      sent.push(message);
    }
  });
  const post = (body, type = 'application/json') => receive({ type, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { post, sent, logged, clock };
}

// AC: 034.1 034.3 034.4
test('L2-034: a valid enquiry becomes one plain text email', async () => {
  const { post, sent, logged } = setup();
  const summary = 'Draft\n<b>Lend</b> tools & "more"\n\nDecided\n- Who: Ada';
  assert.deepEqual(await post(form({ summary })), { status: 200, body: { sent: true } });
  assert.equal(sent.length, 1);
  const [mail] = sent;
  assert.equal(mail.to, env.CONTACT_TO);
  assert.equal(mail.from, env.CONTACT_FROM);
  assert.deepEqual(mail.replyTo, { name: 'Ada', address: 'ada@example.org' });
  assert.ok(mail.text.includes(summary));
  assert.ok(mail.text.includes(id(1)));
  assert.equal('html' in mail, false);
  assert.equal(mail.cc ?? mail.bcc, undefined);
  assert.doesNotMatch(logged.join('\n'), /ada|Lend/i);
});

// AC: 034.1
test('L2-034: email alone is enough', async () => {
  const { post, sent } = setup();
  assert.equal((await post(form({ name: '', summary: '' }))).status, 200);
  assert.match(sent[0].text, /No summary/);
});

// AC: 034.2
test('L2-034: reject line breaks, address lists and malformed fields', async () => {
  const { post, sent } = setup();
  for (const over of [
    { email: 'ada@example.org\r\nBcc: all@example.org' }, { email: 'ada@example.org\n' }, { email: 'a@b.co,c@d.co' },
    { email: 'Ada <a@b.co>' }, { email: 'nobody' }, { email: 'a@b' }, { email: '' }, { email: 7 }, { email: 'a'.repeat(250) + '@b.co' },
    { name: 'Ada\nBcc: x' }, { name: 'Ada\u2028x' }, { name: 'Ada\u0000' }, { name: 'a'.repeat(101) }, { name: null },
    { summary: ['x'] }, { id: 'x' }, { id: undefined }
  ]) assert.equal((await post(form(over))).status, 400, JSON.stringify(over).slice(0, 80));
  for (const body of ['', 'nope', 'null', '[]', '"text"']) assert.equal((await post(body)).status, 400, body);
  assert.equal(sent.length, 0);
});

// AC: 034.5
test('L2-034: missing settings refuse the enquiry', async () => {
  for (const key of Object.keys(env)) {
    const { post, sent } = setup({ settings: { ...env, [key]: '' } });
    assert.equal((await post(form())).status, 503);
    assert.equal(sent.length, 0);
  }
});

// AC: 034.6
test('L2-034: a provider failure is reported without details and can be retried', async () => {
  const { post, sent, logged } = setup({ fail: 1 });
  const reply = await post(form());
  assert.equal(reply.status, 502);
  assert.doesNotMatch(JSON.stringify(reply) + logged.join('\n'), /ada|mail\.example|rejected/);
  assert.match(logged.join('\n'), /EAUTH/);
  assert.equal((await post(form())).status, 200);
  assert.equal(sent.length, 1);
});

// AC: 035.1 035.2 035.5
test('L2-035: refuse bots, oversized messages and foreign forms', async () => {
  const { post, sent } = setup();
  assert.equal((await post(form({ website: 'https://spam.example' }))).status, 400);
  for (const elapsed of [0, 1999, undefined, '5000', -1]) assert.equal((await post(form({ elapsed }))).status, 400);
  assert.equal((await post(form({ summary: 'a'.repeat(limits.summary + 1) }))).status, 400);
  assert.equal((await post(form({ extra: 'é'.repeat(limits.bytes / 2) }))).status, 413);
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data', '', null])
    assert.equal((await post(form(), type)).status, 415);
  assert.equal(sent.length, 0);
  assert.equal((await post(form({ summary: 'é'.repeat(limits.summary) }), 'application/json; charset=utf-8')).status, 200);
});

// AC: 035.4
test('L2-035: a repeated form is sent once, even at the same moment', async () => {
  const { post, sent } = setup();
  const replies = await Promise.all([post(form()), post(form())]);
  replies.push(await post(form()));
  assert.deepEqual(replies.map(r => r.status), [200, 200, 200]);
  assert.equal(sent.length, 1);
});

// AC: 035.3
test('L2-035: a daily cap resets at midnight UTC and ignores failures', async () => {
  const { post, sent, clock } = setup({ fail: 1 });
  assert.equal((await post(form())).status, 502);
  for (let i = 0; i < limits.daily; i++) assert.equal((await post(form({ id: id(i + 10) }))).status, 200);
  assert.equal((await post(form({ id: id(999) }))).status, 429);
  assert.equal((await post(form({ id: id(10) }))).status, 200);
  assert.equal(sent.length, limits.daily);
  clock.now = Date.UTC(2026, 0, 2);
  assert.equal((await post(form({ id: id(999) }))).status, 200);
});

// AC: 031.4
test('L2-034: deployment carries the API and no address or key', async () => {
  const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
  const workflow = await read('.github/workflows/publish.yml');
  assert.match(workflow, /api_location: api/);
  const config = JSON.parse(await read('web/staticwebapp.config.json'));
  assert.equal(config.platform.apiRuntime, 'node:22');
  const source = await read('api/contact.js') + await read('api/enquiry.js') + workflow;
  assert.doesNotMatch(source, /[\w.+-]+@(?!example)[\w-]+\.(?:com|dev|org|net)\b/);
});
