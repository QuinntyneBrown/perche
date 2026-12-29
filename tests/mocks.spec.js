import { expect, test } from './fixtures.js';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = pathToFileURL('docs/mocks/');
const { screens } = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));
const paths = screens.flatMap((screen) =>
  screen.states.map((state) => `${screen.kind}s/${screen.id}/${state}.html`)
);

test('offline gallery links every snapshot and both themes fit', async ({ page, gallery }, info) => {
  test.setTimeout(process.env.CAPTURE ? 300000 : 90000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) problems.push(r.url());
  });
  page.on('requestfailed', (r) => problems.push(r.url()));
  await gallery.open('index.html');
  const hrefs = await gallery.links
    .evaluateAll((links) => links.map((a) => a.href.split('?')[0]));
  expect([...new Set(hrefs)].sort()).toEqual(paths.map((p) => new URL(p, root).href).sort());
  await expect(gallery.states).toHaveCount(84);

  for (const file of ['index.html', ...paths]) {
    if (file !== 'index.html') await gallery.open(file);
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
        const result = await gallery.inspect(mode);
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

test('keyboard, setup and newsletter corrections keep independent decisions', async ({ page, interview, gallery }) => {
  test.setTimeout(60000);
  await gallery.open('index.html');
  await gallery.tryInterview.click();
  const draft = interview.draft;
  const text = 'My draft\n<em>Keep me</em>';
  await draft.fill(text);
  await gallery.example('letter').press('Enter');
  await expect(gallery.dialog).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(gallery.dialogFocus).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(gallery.example('letter')).toBeFocused();
  await gallery.example('letter').press('Space');
  await gallery.button('Replace draft').press('Enter');
  await gallery.example('plan').press('Enter');
  await gallery.button('Put my draft back').press('Enter');
  await expect(draft).toHaveValue(text);
  await draft.fill('');
  await gallery.example('letter').press('Space');
  await interview.download.press('Enter');
  await draft.press('End');
  await draft.press('Enter');
  await draft.pressSequentially('For schools.');
  await gallery.button('Stop download').press('Enter');
  await expect(draft).toHaveValue(/For schools\.$/);
  await interview.download.press('Enter');
  await expect(gallery.button('Start the interview')).toBeVisible({ timeout: 8000 });
  await draft.press('Control+Enter');
  await expect(interview.reply('buyer')).toBeVisible();
  await expect(gallery.heading).toBeFocused();
  await interview.reply('buyer').fill('Schools');
  await gallery.button('Yes · First reader').press('Enter');
  await gallery.button('Change · First reader').press('Enter');
  await expect(interview.reply('buyer')).toHaveValue('Schools');
  await interview.reply('buyer').press('Control+Enter');
  await expect(interview.reply('buyer')).toHaveCount(0);
  await expect(interview.reply('price')).toHaveCount(0);
  await interview.reply('budget').fill('yes');
  await interview.reply('budget').press('Control+Enter');
  await expect(interview.reply('price-title')).toContainText('this audience');
  for (const topic of ['Pilot price', 'Launch test']) {
    await gallery.button('Yes · ' + topic).press('Space');
    await gallery.button('Send answers').press('Enter');
  }
  await gallery.button('Change First reader').press('Enter');
  await interview.revision.press('Escape');
  await expect(gallery.button('Change First reader')).toBeFocused();
  await gallery.button('Change First reader').press('Enter');
  await interview.revision.fill('Secondary schools');
  await interview.revision.press('Control+Enter');
  await expect(interview.confirm).toBeDisabled();
  await gallery.button('Ask me again').press('Enter');
  await expect(interview.reply('price')).toBeVisible();
  await expect(interview.reply('budget')).toHaveCount(0);
  await expect(gallery.count).toHaveText('2 of 4 settled');
});

test('free loans, blocked confirmation, denied copy and withdrawal', async ({ page, interview, gallery }) => {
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
  await gallery.open('pages/review/default.html');
  await gallery.button('Change Who pays').click();
  const revision = interview.revision;
  await revision.fill('not sure');
  await gallery.button('Save answer').click();
  await expect(revision).toHaveAttribute('aria-invalid', 'true');
  await revision.fill('Free for everyone');
  await gallery.button('Save answer').click();
  await expect(interview.confirm).toHaveCount(0);
  await gallery.button('Answer now').click();
  for (const topic of ['Running costs', 'When to stop']) {
    await gallery.button('Yes · ' + topic).click();
    await gallery.button('Send answers').click();
  }
  await interview.confirm.click();
  await gallery.button('Copy summary').click();
  await expect(interview.copyText).toHaveValue(
    /Draft\n.*\n\nDecided\n[\s\S]*Not checked yet/
  );
  expect(await page.evaluate(() => window.attempt)).not.toContain('Price of a loan');
  await gallery.button('Make a correction').click();
  await expect(interview.confirm).toBeEnabled();
  await gallery.button('Start over').click();
  await gallery.button('Clear answers').click();
  await expect(interview.draft).toHaveValue(/neighbours/);
});

test('draft, round, review, plan and contact meet automated accessibility checks in both themes', async ({ page, gallery }) => {
  test.setTimeout(60000);
  for (const stage of ['draft', 'interview', 'review', 'plan', 'contact']) {
    await gallery.open('pages/' + stage + '/default.html');
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await gallery.button('Use dark theme').click();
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

test('L2-027–030: walk from a confirmed summary through the build plan and back', async ({ page, plan, gallery }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied = text; } } })
  );
  await gallery.open('pages/review/confirmed.html');
  await plan.openPlan.click();
  await plan.copy.click();
  expect(await page.evaluate(() => window.copied)).toContain('--- BRIEF ---\nDraft\nAn app that lets neighbours');
  await expect(plan.step(/Design/)).toBeFocused();
  await gallery.button('Back to summary').click();
  await expect(plan.openPlan).toBeFocused();
  await plan.openPlan.click();
  await expect(plan.step(/Requirements.*Copied/)).toBeVisible();
});

test('L2-031–033: walk from the build plan to a sent message without a request', async ({ plan, contact, gallery }) => {
  await gallery.open('pages/plan/offer.html');
  await plan.talk.click();
  await expect(contact.summary).toHaveValue(/Decided/);
  await contact.email.fill('ada');
  await gallery.button('Send to Quinn').click();
  await expect(gallery.alert).toBeVisible();
  await contact.email.fill('ada@example.com');
  await gallery.button('Send to Quinn').click();
  await expect(gallery.heading).toHaveText('Sent.');
});
