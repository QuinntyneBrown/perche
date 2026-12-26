import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = pathToFileURL('docs/mocks/');
const open = (page, path) => page.goto(new URL(path, root).href);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const { screens } = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
const paths = screens.flatMap((screen) =>
  screen.states.map((state) => `${screen.kind}s/${screen.id}/${state}.html`)
);

test('offline gallery links every snapshot and both themes fit', async ({ page }, info) => {
  test.setTimeout(process.env.CAPTURE ? 300000 : 90000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) problems.push(r.url());
  });
  page.on('requestfailed', (r) => problems.push(r.url()));
  await open(page, 'index.html');
  const hrefs = await page
    .locator('a[href*=".html"]')
    .evaluateAll((links) => links.map((a) => a.href.split('?')[0]));
  expect([...new Set(hrefs)].sort()).toEqual(paths.map((p) => new URL(p, root).href).sort());
  await expect(page.locator('.stages .state-list a')).toHaveCount(84);

  for (const file of ['index.html', ...paths]) {
    if (file !== 'index.html') await open(page, file);
    await page.evaluate(() => document.fonts.ready);
    const widths = process.env.CAPTURE
      ? info.project.name === 'phone'
        ? [320, 360, 375, 390, 575, 576, 767, 768]
        : [991, 992, 1023, 1024, 1199, 1200, 1280, 1440]
      : [page.viewportSize().width];
    for (const width of widths) {
      if (process.env.CAPTURE)
        await page.setViewportSize({
          width,
          height: width === 768 ? 1024 : width === 390 ? 844 : width === 1280 ? 900 : 812
        });
      for (const mode of ['light', 'dark']) {
        const result = await page.evaluate((mode) => {
          if (document.body.dataset.mode !== mode) {
            document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
          }
          const dialog = document.querySelector('dialog');
          return {
            mode: document.body.dataset.mode,
            fits:
              document.documentElement.scrollWidth <= innerWidth &&
              (!dialog || (dialog.open && dialog.scrollWidth <= dialog.clientWidth)),
            loaded: [...document.images].every((img) => img.naturalWidth > 0),
            headings: document.querySelectorAll('h1').length
          };
        }, mode);
        expect(result, file + ' at ' + width).toEqual({ mode, fits: true, loaded: true, headings: 1 });
        if (process.env.CAPTURE && [360, 390, 768, 1280].includes(width)) {
          await page.screenshot({
            path: info.outputPath(`${width}-${mode}-${file.replaceAll('/', '-')}.png`),
            fullPage: true,
            animations: 'disabled'
          });
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test('keyboard, setup and newsletter corrections keep independent decisions', async ({ page }) => {
  test.setTimeout(60000);
  await open(page, 'index.html');
  await page.getByRole('link', { name: 'Try the interview' }).click();
  const draft = page.locator('#idea');
  const text = 'My draft\n<em>Keep me</em>';
  await draft.fill(text);
  await page.locator('[data-action="example-letter"]').press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('dialog :focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-action="example-letter"]')).toBeFocused();
  await page.locator('[data-action="example-letter"]').press('Space');
  await button(page, 'Replace draft').press('Enter');
  await page.locator('[data-action="example-plan"]').press('Enter');
  await button(page, 'Put my draft back').press('Enter');
  await expect(draft).toHaveValue(text);
  await draft.fill('');
  await page.locator('[data-action="example-letter"]').press('Space');
  await button(page, 'Download the model').press('Enter');
  await draft.press('End');
  await draft.press('Enter');
  await draft.pressSequentially('For schools.');
  await button(page, 'Stop download').press('Enter');
  await expect(draft).toHaveValue(/For schools\.$/);
  await button(page, 'Download the model').press('Enter');
  await expect(button(page, 'Start the interview')).toBeVisible({ timeout: 8000 });
  await draft.press('Control+Enter');
  await expect(page.locator('#reply-buyer')).toBeVisible();
  await expect(page.locator('h1')).toBeFocused();
  await page.locator('#reply-buyer').fill('Schools');
  await button(page, 'Yes · First reader').press('Enter');
  await button(page, 'Change · First reader').press('Enter');
  await expect(page.locator('#reply-buyer')).toHaveValue('Schools');
  await page.locator('#reply-buyer').press('Control+Enter');
  await expect(page.locator('#reply-buyer')).toHaveCount(0);
  await expect(page.locator('#reply-price')).toHaveCount(0);
  await page.locator('#reply-budget').fill('yes');
  await page.locator('#reply-budget').press('Control+Enter');
  await expect(page.locator('#reply-price-title')).toContainText('this audience');
  for (const topic of ['Pilot price', 'Launch test']) {
    await button(page, 'Yes · ' + topic).press('Space');
    await button(page, 'Send answers').press('Enter');
  }
  await button(page, 'Change First reader').press('Enter');
  await page.locator('#revision').press('Escape');
  await expect(button(page, 'Change First reader')).toBeFocused();
  await button(page, 'Change First reader').press('Enter');
  await page.locator('#revision').fill('Secondary schools');
  await page.locator('#revision').press('Control+Enter');
  await expect(button(page, 'Yes, confirm this')).toBeDisabled();
  await button(page, 'Ask me again').press('Enter');
  await expect(page.locator('#reply-price')).toBeVisible();
  await expect(page.locator('#reply-budget')).toHaveCount(0);
  await expect(page.locator('.tally strong')).toHaveText('2 of 4 settled');
});

test('free loans, blocked confirmation, denied copy and withdrawal', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.attempt = text;
          throw Error('denied');
        }
      }
    })
  );
  await open(page, 'pages/review/default.html');
  await button(page, 'Change Who pays').click();
  const revision = page.locator('#revision');
  await revision.fill('not sure');
  await button(page, 'Save answer').click();
  await expect(revision).toHaveAttribute('aria-invalid', 'true');
  await revision.fill('Free for everyone');
  await button(page, 'Save answer').click();
  await expect(button(page, 'Yes, confirm this')).toHaveCount(0);
  await button(page, 'Answer now').click();
  for (const topic of ['Running costs', 'When to stop']) {
    await button(page, 'Yes · ' + topic).click();
    await button(page, 'Send answers').click();
  }
  await button(page, 'Yes, confirm this').click();
  await button(page, 'Copy summary').click();
  await expect(page.getByLabel('Summary to copy')).toHaveValue(
    /Draft\n.*\n\nDecided\n[\s\S]*Not checked yet/
  );
  expect(await page.evaluate(() => window.attempt)).not.toContain('Price of a loan');
  await button(page, 'Make a correction').click();
  await expect(button(page, 'Yes, confirm this')).toBeEnabled();
  await button(page, 'Start over').click();
  await button(page, 'Clear answers').click();
  await expect(page.locator('#idea')).toHaveValue(/neighbours/);
});

test('draft, round, review, plan and contact meet automated accessibility checks in both themes', async ({ page }) => {
  test.setTimeout(60000);
  for (const stage of ['draft', 'interview', 'review', 'plan', 'contact']) {
    await open(page, 'pages/' + stage + '/default.html');
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await button(page, 'Use dark theme').click();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        stage + ' ' + theme
      ).toEqual([]);
    }
  }
});

test('L2-027–030: walk from a confirmed summary through the build plan and back', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } })
  );
  await open(page, 'pages/review/confirmed.html');
  await button(page, 'Get a build plan').click();
  await button(page, 'Copy prompt').click();
  expect(await page.evaluate(() => window.copied)).toContain('--- BRIEF ---\nDraft\nAn app that lets neighbours');
  await expect(page.getByRole('button', { name: /Design/ })).toBeFocused();
  await button(page, 'Back to summary').click();
  await expect(button(page, 'Get a build plan')).toBeFocused();
  await button(page, 'Get a build plan').click();
  await expect(page.getByRole('button', { name: /Requirements.*Copied/ })).toBeVisible();
});

test('L2-031–033: walk from the build plan to a sent message without a request', async ({ page }) => {
  await open(page, 'pages/plan/offer.html');
  await button(page, 'Talk to Quinn').click();
  await expect(page.getByLabel('What you’ll send')).toHaveValue(/Decided/);
  await page.getByLabel('Email').fill('ada');
  await button(page, 'Send to Quinn').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Email').fill('ada@example.com');
  await button(page, 'Send to Quinn').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sent.');
});
