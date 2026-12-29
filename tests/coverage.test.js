// Acceptance Test
// Traces to: L2-021
// Description: Reject missing or obsolete criterion references on acceptance tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('./', import.meta.url);
const read = file => readFileSync(new URL(file, dir), 'utf8');

// AC: 021.1
test('L2-021: every numbered criterion has a test reference', () => {
  const required = new Set();
  const covered = new Set();
  let requirement;
  for (const line of read('../docs/specs/L2.md').split(/\r?\n/)) {
    const heading = /^## L2-(\d+):/.exec(line);
    if (heading) requirement = heading[1];
    const criterion = /^(\d+)\. /.exec(line);
    if (criterion && requirement) required.add(requirement + '.' + criterion[1]);
  }
  assert.ok(required.size, 'No L2 acceptance criteria found');
  for (const file of readdirSync(dir).filter(name => /\.(test|spec|probe)\.js$/.test(name))) {
    for (const [, ids] of read(file).matchAll(/^\/\/ AC: (.+)\r?\ntest\(/gm)) {
      for (const id of ids.trim().split(/\s+/)) {
        assert.ok(required.has(id), file + ' references unknown criterion ' + id);
        covered.add(id);
      }
    }
  }
  assert.deepEqual([...required.difference(covered)], [], 'Missing acceptance tests');
});
