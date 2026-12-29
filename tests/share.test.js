// Acceptance Test
// Traces to: L2-026
// Description: Describe the page to apps that preview shared links.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const web = new URL('../web/', import.meta.url);
const html = readFileSync(new URL('index.html', web), 'utf8');
const head = html.slice(0, html.indexOf('</head>'));
const tags = [...head.matchAll(/<(?:meta|link)\s[^>]*>/g)].map(([tag]) =>
  Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
const meta = name => {
  const found = tags.filter(tag => (tag.property ?? tag.name) === name);
  assert.equal(found.length, 1, 'expected one ' + name + ' tag');
  return found[0].content;
};
const link = rel => tags.find(tag => tag.rel === rel)?.href;

function png(path) {
  const url = new URL(path, web);
  assert.ok(existsSync(url), path + ' is missing');
  const file = readFileSync(url);
  assert.equal(file.toString('latin1', 1, 4), 'PNG');
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20), size: file.length };
}

// AC: 026.1 026.2
test('L2-026: page source describes the shared link', () => {
  assert.equal(meta('og:type'), 'website');
  assert.equal(meta('og:site_name'), 'perché');
  assert.ok(meta('og:title'));
  assert.equal(meta('og:description'), meta('description'));
  assert.ok(meta('og:description').length >= 100, 'LinkedIn asks for at least 100 characters');
  assert.equal(meta('og:url'), link('canonical'));
  assert.ok(meta('og:image:alt'));
  assert.equal(meta('twitter:card'), 'summary_large_image');
});

// AC: 026.2 026.3
test('L2-026: preview image matches its declared type and size', () => {
  const image = new URL(meta('og:image'));
  assert.equal(image.origin, new URL(link('canonical')).origin);
  assert.equal(image.protocol, 'https:');
  assert.equal(meta('og:image:type'), 'image/png');
  const { width, height, size } = png(image.pathname.slice(1));
  assert.deepEqual([width, height], [1200, 630]);
  assert.deepEqual([meta('og:image:width'), meta('og:image:height')], ['1200', '630']);
  assert.ok(size < 600_000, 'WhatsApp ignores images of 600 KB or more');
});

// AC: 026.5
test('L2-026: site icon is a square PNG', () => {
  const icon = link('apple-touch-icon');
  assert.ok(icon, 'expected an apple-touch-icon link');
  const { width, height } = png(icon);
  assert.equal(width, height);
  assert.ok(width >= 108);
});
