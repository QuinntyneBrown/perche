import { CatalogPage } from './pages/design-system.js';
import { test, expect } from './fixtures.js';
test('the offline catalog resolves both themes and all live contrast pairs', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('foundations/color');
  await expect(catalog.contrast.first()).toHaveAttribute('data-pass', 'true');
  expect(await catalog.contrast.count()).toBeGreaterThan(100);
  await expect(catalog.failures).toHaveCount(0);
  const swatches = catalog.swatches;
  const colors = () => swatches.evaluateAll(nodes => nodes.map(n => getComputedStyle(n).backgroundColor));
  const before = await colors();
  expect(new Set(before).size).toBe(2);
  await catalog.theme.click();
  expect(await colors()).toEqual(before);
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
});

test('reference controls support keyboard navigation and focus return', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('components/dialog');
  const trigger = catalog.dialogTrigger;
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(catalog.dialogButton.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await catalog.open('components/menu');
  const menu = catalog.menuTrigger;
  await menu.focus();
  await page.keyboard.press('ArrowDown');
  await expect(catalog.menuItem.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();

  await catalog.open('components/tabs');
  await catalog.tab.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(catalog.panel).toHaveText('Five interviews');
});
