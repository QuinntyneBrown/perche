import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';

const root = pathToFileURL('docs/design-system/');
const open = (page, file) => page.goto(new URL(file + '.html', root).href);

test('the offline catalog resolves both themes and all live contrast pairs', async ({ page }) => {
  await open(page, 'foundations/color');
  await expect(page.locator('[data-contrast]').first()).toHaveAttribute('data-pass', 'true');
  expect(await page.locator('[data-contrast]').count()).toBeGreaterThan(100);
  await expect(page.locator('[data-contrast]:not([data-pass=true])')).toHaveCount(0);
  const swatches = page.locator('.ds-themes .ds-swatch:first-child .ds-swatch__chip');
  const colors = () => swatches.evaluateAll(nodes => nodes.map(n => getComputedStyle(n).backgroundColor));
  const before = await colors();
  expect(new Set(before).size).toBe(2);
  await page.locator('.ds-theme-toggle').click();
  expect(await colors()).toEqual(before);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
});

test('reference controls support keyboard navigation and focus return', async ({ page }) => {
  await open(page, 'components/dialog');
  const trigger = page.locator('#overview [data-dialog]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#overview dialog button').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await open(page, 'components/menu');
  const menu = page.locator('#overview [aria-haspopup]');
  await menu.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#overview [role=menuitem]').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();

  await open(page, 'components/tabs');
  await page.locator('#overview [role=tab]').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#overview [role=tabpanel]:visible')).toHaveText('Five interviews');
});
