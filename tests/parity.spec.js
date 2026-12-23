// Acceptance Test
// Traces to: L2-001 through L2-025
// Description: Compare each product state with the current gallery in both themes.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';

const gallery = new URL('../docs/mocks/', import.meta.url);
const { screens } = JSON.parse(readFileSync(new URL('manifest.json', gallery)));
const paths = screens.filter(s => s.id !== 'manual').flatMap(s =>
  s.states.map(name => s.kind + 's/' + s.id + '/' + name + '.html'));

async function capture(page) {
  await page.evaluate(async () => {
    document.activeElement.blur();
    window.scrollTo(0, 0);
    await document.fonts.ready;
    // Give both pages a fresh paint after fonts and modal focus have settled.
    document.body.style.visibility = 'hidden';
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    document.body.style.visibility = '';
    await Promise.all([...document.images].map(img => img.decode()));
  });
  return page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
}

for (const theme of ['light', 'dark']) {
  test('L2-017–019: ' + theme + ' gallery matches the product renderer', async ({ page, context }, info) => {
    test.setTimeout(120000);
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    const mock = await context.newPage();
    await mock.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('/');
    const failures = [];
    for (const path of paths) {
      await mock.goto(new URL(path + '?chrome=0&theme=' + theme, gallery).href);
      // Supply only example data. Production code renders the markup and styles.
      const data = await mock.evaluate(() => {
        const { screen, state } = document.querySelector('#surface').dataset;
        const I = window.percheInterview;
        const v = I.start(screen, state);
        if (v.s) {
          const s = v.s;
          const summary = window.percheViews.summary(s);
          v.s = {
            draft: s.draft, round: s.round, replies: s.replies, gaps: s.gaps, note: s.note,
            rows: I.map(s), questions: I.questions(s), claims: summary.claims, line: summary.line,
            affected: Object.fromEntries(I.map(s).map(d => [d.id, I.relatives(s, d.id)]))
          };
        }
        return v;
      });
      await page.evaluate(async data => {
        const { render } = await import('/ui.js');
        document.querySelector('#surface').innerHTML = render(data);
        document.querySelector('dialog')?.showModal();
      }, data);
      const [actual, expected] = await Promise.all([capture(page), capture(mock)]);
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
