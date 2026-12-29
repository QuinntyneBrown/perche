// Acceptance Test
// Traces to: L2-001 through L2-025
// Description: Compare each product state with the current gallery in both themes.
import { SnapshotPage } from './pages/snapshot.js';
import { expect, test } from './fixtures.js';
import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';

const gallery = new URL('../docs/mocks/', import.meta.url);
const { screens } = JSON.parse(readFileSync(new URL('manifest.json', gallery)));
const paths = screens.filter(s => s.id !== 'manual').flatMap(s =>
  s.states.map(name => s.kind + 's/' + s.id + '/' + name + '.html'));

for (const theme of ['light', 'dark']) {
  test('L2-017–019: ' + theme + ' gallery matches the product renderer', async ({ page, context }, info) => {
    test.setTimeout(120000);
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const mock = await context.newPage();
    await mock.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const product = new SnapshotPage(page);
    const reference = new SnapshotPage(mock);
    await page.goto('/');
    const failures = [];
    for (const path of paths) {
      await reference.open(path + '?chrome=0&theme=' + theme);
      // Supply only example data. Production code renders the markup and styles.
      await product.render(await reference.state());
      const [actual, expected] = await Promise.all([product.capture(), reference.capture()]);
      if (!actual.equals(expected)) {
        failures.push(path);
        if (failures.length <= 3) for (const [name, body] of Object.entries({ actual, expected })) {
          await info.attach(path + '-' + name, { body, contentType: 'image/png' });
        }
      }
      if (/^pages\/(draft|interview|review)\/default.html$/.test(path)) {
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect.soft(violations.filter(v => ['serious', 'critical'].includes(v.impact))).toEqual([]);
      }
    }
    expect(failures).toEqual([]);
  });
}
