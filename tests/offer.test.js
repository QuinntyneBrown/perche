// Acceptance Test
// Traces to: L2-031
// Description: Publish the offer only from valid settings and keep addresses out of the repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { publish } from '../tools/offer.mjs';

const load = source => import('data:text/javascript,' + encodeURIComponent(source)).then(m => m.offer);

// AC: 031.4
test('L2-031: settings become the published offer', async () => {
  assert.deepEqual(await load(publish({ PERCHE_OFFER: 'open', CONTACT_EMAIL: 'help@example.com' })), { status: 'open', email: 'help@example.com' });
  assert.deepEqual(await load(publish({ PERCHE_OFFER: 'paused', CONTACT_EMAIL: '' })), { status: 'paused', email: '' });
  assert.deepEqual(await load(publish({ CONTACT_EMAIL: 'help@example.com' })), { status: 'off', email: '' });
});

// AC: 031.4
test('L2-031: a mistyped setting stops the deployment', () => {
  assert.throws(() => publish({ PERCHE_OFFER: 'yes' }), /PERCHE_OFFER/);
  assert.throws(() => publish({ PERCHE_OFFER: 'open', CONTACT_EMAIL: 'x";alert(1)//' }), /CONTACT_EMAIL/);
});

// AC: 031.4
test('L2-031: the repository publishes no offer and no address', async () => {
  const source = (await readFile(new URL('../web/offer.js', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
  assert.equal(source, publish({}));
});
