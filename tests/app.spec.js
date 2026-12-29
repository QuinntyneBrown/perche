// Acceptance Test
// Traces to: L2-001 through L2-025
// Description: Exercise the private interview on desktop and phone.
import { expect, test } from './fixtures.js';
import { InterviewPage } from './pages/interview.js';
import {
  accessible, decision, final, first, followUp, layout, clipboard, widths
} from './device.js';

// AC: 006.3 006.4 007.1 011.3 013.4 014.1 018.4 019.3
test('keyboard interview waits, adapts, reviews and confirms without requests', async ({ page, interview }) => {
  await interview.open([first, followUp, final]);
  await layout(page, 'start');
  await accessible(page);
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await interview.draft.fill('Should I build a booking tool?');
  await interview.draft.press('Control+Enter');
  await expect(interview.title('2 questions for you')).toBeFocused();
  const answers = interview.fields;
  await expect(answers).toHaveCount(2);
  await expect(interview.questions).not.toContainText(['What price will you test?']);
  await layout(page, 'round');
  await accessible(page);
  await answers.first().fill('My audience');
  await interview.button('Yes · First audience').press('Enter');
  await expect(answers).toHaveCount(1);
  await interview.button('Change · First audience').press('Enter');
  await expect(answers.first()).toHaveValue('My audience');
  await interview.button('Yes · First audience').click();
  await answers.first().fill('Three deposits');
  await expect(interview.text('2 of 2 answered')).toBeVisible();
  expect(await page.evaluate(() => window.inputs.length)).toBe(1);
  await interview.send.click();
  await expect(interview.text('What would café owners pay for a pilot?')).toBeVisible();
  await expect(answers).toHaveCount(1);
  const update = await page.evaluate(() => JSON.parse(window.inputs[1]));
  expect(update.decisions[0].answer).toBe(first.decisions[0].recommendation);
  expect(update.decisions[1].reply).toBe('Three deposits');
  await answers.fill('yes');
  await answers.press('Control+Enter');
  await expect(interview.text(final.summary)).toBeVisible();
  await expect(interview.text('Three deposits')).toBeVisible();
  await layout(page, 'review');
  await accessible(page);
  await interview.confirm.click();
  await expect(interview.title('That’s settled.')).toBeVisible();
  expect(await page.evaluate(() => window.inputs.length)).toBe(3);
  expect(requests).toEqual([]);
  await interview.button('Start a new draft').click();
  await expect(interview.draft).toHaveValue('');
});

// AC: 007.2 007.3 011.5 013.2 013.3
test('partial answers, revision and reset preserve the correct decisions', async ({ page, interview }) => {
  await interview.open([first, { ...followUp, decisions: [] }, followUp, final, final]);
  await interview.button('Decision Taking a smaller salary to lead a team').click();
  await expect(interview.draft).toBeFocused();
  await interview.start.click();
  await interview.send.click();
  await expect(interview.alert).toContainText('at least one');
  expect(await page.evaluate(() => window.inputs.length)).toBe(1);
  await interview.fields.first().fill('yes');
  await interview.send.click();
  await expect(interview.fields).toHaveCount(1);
  await expect(interview.text('What would count as demand?')).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await interview.fields.fill('Yes');
    await interview.send.click();
  }
  await interview.button('Change First audience').click();
  await interview.fields.fill('Bookshops');
  await interview.button('Save answer').click();
  await expect(interview.notice).toContainText('First price');
  await interview.button('Ask me again').click();
  await expect(interview.fields).toHaveCount(1);
  await expect(interview.title(/café owners pay/)).toBeVisible();
  await interview.button('Start over').click();
  await page.keyboard.press('Escape');
  await expect(interview.title(/café owners pay/)).toBeVisible();
  await interview.button('Start over').click();
  await interview.button('Clear answers').click();
  await expect(interview.draft).toHaveValue(/smaller company/);
});

// AC: 003.1 004.1 004.3 013.1
test('setup is opt-in, progress is visible and cancellation preserves the draft', async ({ page, interview }) => {
  await interview.open([first], 'downloadable');
  await interview.draft.fill('My plan');
  await interview.button('Model details').click();
  expect(await page.evaluate(() => window.starts)).toBe(0);
  await interview.dialogDownload.click();
  await expect(interview.text(/36%/)).toBeVisible();
  await interview.button('Stop download').press('Enter');
  expect(await page.evaluate(() => window.aborts)).toBe(1);
  await page.evaluate(() => window.progress(0.91));
  await expect(interview.progress).toHaveCount(0);
  await expect(interview.draft).toHaveValue('My plan');
  await interview.button('Model details').click();
  await interview.dialogDownload.click();
  await interview.draft.fill('Edited during setup');
  await page.evaluate(() => window.finishDownload());
  await expect(interview.start).toBeVisible();
  expect(await page.evaluate(() => window.inputs)).toEqual([]);
  await interview.start.click();
  expect(await page.evaluate(() => JSON.parse(window.inputs[0]).idea)).toBe('Edited during setup');
  await expect(interview.text('2 questions for you')).toBeVisible();
});

// AC: 003.2
test('missing model gives clear guidance and preserves the draft at 320px', async ({ page, interview }) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await interview.open([], 'missing');
  await expect(interview.text('This browser can’t run the interview')).toBeVisible();
  await interview.draft.fill('A'.repeat(1000));
  await layout(page, 'narrow');
  await interview.button('Model details').click();
  await expect(interview.dialog).toContainText('desktop Chrome');
  await layout(page, 'support');
  await accessible(page);
  await page.keyboard.press('Escape');
  await expect(interview.draft).toHaveValue('A'.repeat(1000));
});

// AC: 012.2 012.3 012.4 016.1
test('setup and generation errors retain text, safely render replies and allow retry', async ({ interview }) => {
  await interview.open(['setup failure', first, 'error', followUp]);
  const text = '<img src=x onerror=alert(1)>';
  await interview.draft.fill(text);
  await interview.start.click();
  await expect(interview.alert).toContainText('Retry');
  await expect(interview.raw).toHaveText(text);
  await interview.button('Try again').click();
  await expect(interview.injectedImage).toHaveCount(0);
  const fields = interview.fields;
  await fields.first().fill('Shops');
  await fields.last().fill('Yes');
  await interview.send.click();
  await expect(interview.alert).toContainText('replies');
  await expect(fields.first()).toHaveValue('Shops');
  await expect(fields.last()).toHaveValue('Yes');
  await interview.button('Send again').click();
  await expect(interview.text('1 question for you')).toBeVisible();
});

// AC: 018.2 019.3
test('help and dark mode work by keyboard', async ({ page, interview }) => {
  await interview.open([]);
  await interview.button('Use dark theme').press('Enter');
  // Measure the selected theme after the button colors finish transitioning.
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  await layout(page, 'dark');
  await accessible(page);
  await interview.button('How it works').press('Enter');
  await expect(interview.dialog).toContainText('English');
  await page.keyboard.press('Escape');
  await expect(interview.button('How it works')).toBeFocused();
});

// AC: 001.2 022.3
test('L2-001, L2-022: validate and restore original text exactly', async ({ interview }) => {
  await interview.open([]);
  await interview.start.click();
  await expect(interview.draft).toBeFocused();
  await expect(interview.draft).toHaveAttribute('aria-invalid', 'true');
  const text = '  My draft\nLine two ';
  await interview.draft.fill(text);
  await interview.button('Plan Moving a team to six-week cycles').click();
  await interview.button('Replace draft').click();
  await expect(interview.draft).toHaveValue(/six-week/);
  await interview.button('Put my draft back').click();
  await expect(interview.draft).toHaveValue(text);
});

// AC: 001.1 002.1 002.2 003.3 012.1
test('L2-002–004, L2-012: type through probe, copy, recheck and recover a download', async ({ page, interview }) => {
  await clipboard(page);
  await interview.open(['download failure'], 'pending');
  await expect(interview.button('Copy draft')).toHaveCount(0);
  const proposal = '  test\nsecond line ';
  await interview.draft.fill('Working draft');
  await interview.draft.fill(proposal);
  await page.evaluate(() => window.checked('unknown'));
  await expect(interview.draft).toHaveValue(proposal);
  await interview.button('Copy draft').click();
  expect(await page.evaluate(() => window.copied)).toBe(proposal);
  await page.evaluate(() => { window.denied = true; });
  await interview.button('Copied').click();
  await expect(interview.alert).toContainText('Select the text');
  expect(await interview.draft.evaluate(el => el.selectionEnd - el.selectionStart)).toBe(proposal.length);
  await interview.button('Check again').click();
  await interview.download.click();
  await expect(interview.text(/64%/)).toBeVisible();
  await expect(interview.setupError).toContainText('connection and free space');
  await interview.draft.fill('edited');
  await interview.button('Try the download again').click();
  await page.evaluate(() => window.finishDownload());
  await expect(interview.start).toBeVisible();
  await expect(interview.draft).toHaveValue('edited');
});

// AC: 023.2 023.3
test('L2-007–009, L2-023: inspect and reopen a chain without losing an independent reply', async ({ page, interview }) => {
  const graph = { ...first, decisions: [...first.decisions,
    decision('offer', 'Offer', 'Which offer?', 'Trial', ['cost']),
    decision('more', 'Next', 'Next step?', 'Ask', ['offer']),
    decision('old', 'Obsolete', 'Obsolete?', 'Skip', ['offer'])] };
  const unchanged = { ...first, decisions: [] };
  await interview.open([graph, { ...followUp, retire: ['old'] }, unchanged, unchanged, unchanged, unchanged, unchanged]);
  await interview.draft.fill('test');
  await interview.start.click();
  for (const n of [1, 2, 3, 4]) {
    await interview.acceptNumber(n);
    if (n !== 1) await interview.send.click();
  }
  await interview.fields.fill('preserve me');
  if (page.viewportSize().width < 1024) await interview.button('Decision map · 4 of 5 settled').click();
  await expect(interview.retired('Obsolete')).toBeVisible();
  await interview.button('Reopen First audience, plus 2 dependent decisions').click();
  await expect(interview.tally.filter({ hasText: '1 of 5 settled' })).toBeVisible();
  await expect(interview.button('Yes · First audience')).toBeVisible();
  await expect(interview.text(/Still open/)).toBeVisible();
  for (const n of [1, 3, 4]) {
    await interview.acceptNumber(n);
    await interview.send.click();
  }
  await expect(interview.fields).toHaveValue('preserve me');
});

// AC: 009.1 013.1 018.3
test('L2-008, L2-009, L2-013: stop a late turn, reject and redirect a proposal', async ({ page, interview }) => {
  const retry = { ...first, decisions: [
    decision('what', 'Success signal', 'How will schools show demand?', 'Get a signed order.')] };
  const price = { ...first, decisions: [
    decision('cost', 'First price', 'What can schools pay?', 'Test $30.', ['who', 'what'])] };
  await interview.open(['wait', first, first, 'wait', followUp, retry, price]);
  await interview.draft.fill('pilot');
  await interview.start.click();
  await interview.button('Back to draft').click();
  await page.evaluate(() => window.release());
  await expect(interview.draft).toHaveValue('pilot');
  await interview.start.click();
  const fields = interview.fields;
  await fields.first().fill('Schools');
  await fields.last().fill('no');
  await interview.send.click();
  await expect(fields.first()).toBeDisabled();
  await interview.button('Stop').press('Space');
  expect(await page.evaluate(() => window.aborts)).toBeGreaterThanOrEqual(2);
  await page.evaluate(() => window.release());
  await expect(fields.first()).toHaveValue('Schools');
  await interview.send.click();
  await expect(interview.text('Get a signed order.')).toBeVisible();
  await expect(fields).toHaveCount(1);
  await fields.fill('yes');
  await interview.send.click();
  await expect(interview.title(/What can schools pay/)).toBeVisible();
  await expect(fields).toHaveCount(1);
});

// AC: 010.3 011.4 011.6 024.1 024.2 024.3 024.4 025.1 025.3 025.4
test('L2-005, L2-010–012, L2-024–025: correct, retry, keep, copy and withdraw consent', async ({ page, interview }) => {
  const assumptions = [{ claim: 'Designers will pay.', test: 'Ask five readers for preorders.' }];
  const review = { ...final, summary: 'Preorders test demand but delay launch.', assumptions };
  const extra = { ...first, decisions: [decision('new', 'Channels', 'Where?', 'Local')] };
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(value) { if (window.savedSummary) throw Error(); window.savedSummary = value; }
  } }));
  await interview.open([first, followUp, review, 'error', review, extra, final]);
  await interview.draft.fill('Paid newsletter');
  await interview.start.click();
  for (const n of [1, 2, 3]) {
    await interview.acceptNumber(n);
    if (n !== 1) await interview.send.click();
  }
  await expect(interview.text(assumptions[0].test)).toBeVisible();
  const change = interview.button('Change First audience');
  await change.click();
  const field = interview.field('First audience');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(change).toBeFocused();
  await change.click();
  await field.fill('not sure');
  await field.press('Control+Enter');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await field.fill('  Designers  ');
  await field.press('Meta+Enter');
  await expect(interview.alert).toContainText('Try saving again');
  await expect(field).toHaveValue('  Designers  ');
  await interview.button('Save answer').click();
  await expect(change).toBeFocused();
  await expect(interview.button('Ask me again')).toBeVisible();
  await interview.button('Keep those answers').click();
  await expect(interview.notice).toHaveCount(0);
  await expect(interview.decisions).toHaveCount(3);
  await expect(change).toBeFocused();
  await expect(interview.text('In your words')).toBeVisible();
  await interview.confirm.click();
  await interview.button('Copy summary').click();
  expect(await page.evaluate(() => window.savedSummary)).toMatch(/Draft.*Paid newsletter.*Decided.*First audience.*Designers.*Not checked yet.*preorders/s);
  await interview.button('Copied').click();
  await expect(interview.alert).toContainText('Select the text');
  await expect(interview.copyText).toHaveValue(/Not checked yet/);
  await expect(interview.button('Copied')).toHaveCount(0);
  await interview.button('Make a correction').click();
  await change.click();
  await field.fill('Builders');
  await interview.button('Save answer').click();
  await expect(interview.confirm).toHaveCount(0);
  await interview.button('Answer now').click();
  await interview.button('Yes · Channels').click();
  await interview.send.click();
  await expect(interview.text('What nobody has checked')).toHaveCount(0);
  await interview.confirm.click();
  await expect(interview.title('That’s settled.')).toBeFocused();
});

// AC: 014.2 015.1 015.2 016.1 017.1 017.3 018.4 019.1 019.5
test('L2-014–019: keyboard, accessibility tree, wrapping, privacy and reload', async ({ page, context, interview, plan }) => {
  const marker = 'private-idea-987';
  const reply = 'private-reply-765' + 'a'.repeat(1900);
  const leaks = [];
  const sensitive = text => [marker, 'private-reply-765', 'private-summary-321'].some(value => text.includes(value));
  page.on('request', request => {
    const contents = [request.url(), JSON.stringify(request.headers()), request.postData()].join(' ');
    if (sensitive(contents) || !request.url().startsWith('http://127.0.0.1:4174/')) leaks.push('request');
  });
  page.on('console', message => {
    if (sensitive(message.text())) leaks.push('console');
  });
  const plain = { ...first, decisions: [decision('a', 'A', '<img src=x onerror=alert(1)>', 'Test')] };
  await interview.open([plain, 'error', { ...final, summary: 'private-summary-321' }]);
  async function matrix(stage) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 812 });
      await layout(page, stage + width);
      if (stage === 'round') {
        await expect(interview.map).toBeVisible({ visible: width >= 1024 });
      }
      if (stage === 'round' || stage === 'review') {
        const bar = interview.primary;
        await expect(bar).toBeInViewport({ ratio: 1 });
      }
    }
  }
  await interview.draft.fill(marker + 'b'.repeat(3000));
  await matrix('draft');
  await interview.draft.press('Control+Enter');
  await expect(interview.injectedImage).toHaveCount(0);
  const field = interview.field('Your answer · 1. A');
  await expect(field).toHaveAccessibleDescription(/<img src=x.*Test/);
  await field.fill(reply);
  await matrix('round');
  await page.setViewportSize({ width: 375, height: 812 });
  const map = interview.button('Decision map · 0 of 1 settled');
  await map.press('Space');
  await expect(map).toMatchAriaSnapshot('- button "Decision map · 0 of 1 settled" [expanded]');
  await map.press('Space');
  await expect(interview.map).toBeHidden();
  await expect(map).toHaveAttribute('aria-expanded', 'false');
  await field.press('Control+Enter');
  await expect(interview.alert).toBeVisible();
  await interview.button('Send again').press('Enter');
  await matrix('review');
  await interview.confirm.press('Enter');
  await matrix('confirmed');
  await plan.openPlan.press('Enter');
  await expect(plan.prompt).toHaveValue(new RegExp(marker));
  expect(await page.evaluate(async () => [
    localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    (await caches.keys()).length, document.cookie, location.pathname + location.search + location.hash
  ])).toEqual([0, 0, 0, 0, '', '/']);
  expect(sensitive(await page.evaluate(() => JSON.stringify(history.state)))).toBe(false);
  const other = await context.newPage();
  await other.goto('/');
  await expect(new InterviewPage(other).draft).toHaveValue('');
  await page.reload();
  await expect(interview.draft).toHaveValue('');
  expect(leaks).toEqual([]);
});

// AC: 020.1 020.2 020.3
test('L2-020: busy feedback is immediate and repeated submissions have one owner', async ({ page, interview }) => {
  await interview.open([first, 'wait', followUp]);
  await interview.draft.fill('A plan');
  const times = await interview.measureStarts();
  expect(times.filter(t => t < 200).length).toBeGreaterThanOrEqual(19);
  expect(await page.evaluate(() => [window.starts, window.destroyed])).toEqual([20, 20]);
  await interview.start.click();
  await interview.button('Yes · First audience').click();
  await interview.button('Yes · Success signal').click();
  await interview.send.evaluate(send => { for (let i = 0; i < 10; i++) send.click(); });
  expect(await page.evaluate(() => window.inputs.length)).toBe(2);
  await page.evaluate(() => window.release());
  await expect(interview.reply('cost')).toBeVisible();
  expect(await page.evaluate(() => [window.starts, window.destroyed])).toEqual([22, 22]);
});

// AC: 009.2 010.3 011.4 025.2
test('L2-009–011, L2-025: correcting a paid pilot to free retires its price and rechecks the stopping rule', async ({ page, interview }) => {
  const payer = decision('payer', 'Who pays', 'Charge borrowers?', 'Borrowers pay.');
  const price = decision('price', 'Loan price', 'Which price?', '10%', ['payer']);
  const stop = decision('stop-rule', 'When to stop', 'When?', 'After ten loans', ['price']);
  const costs = decision('costs', 'Running costs', 'How will you fund it?', 'A grant', ['payer']);
  const empty = { ...first, decisions: [] };
  const changed = { ...empty, retire: ['price'], decisions: [costs, { ...stop, dependsOn: ['costs'] }] };
  await clipboard(page);
  await interview.open([{ ...first, decisions: [payer, price, stop] }, empty, empty,
    { ...final, summary: 'Paid loans' }, changed, empty, { ...final, summary: 'Free with a grant' }]);
  await interview.draft.fill('Tool lending');
  await interview.start.click();
  async function accept(topic) {
    await interview.button('Yes · ' + topic).click();
    await interview.send.click();
  }
  for (const topic of ['Who pays', 'Loan price', 'When to stop']) await accept(topic);
  await interview.button('Change Who pays').click();
  await interview.revision.fill('Free for everyone');
  await interview.button('Save answer').click();
  await expect(interview.confirm).toHaveCount(0);
  await interview.button('Answer now').click();
  await accept('Running costs');
  await accept('When to stop');
  await expect(interview.aside).toContainText('Loan price');
  await expect(interview.decisions.filter({ hasText: 'Loan price' })).toHaveCount(0);
  await interview.confirm.click();
  await expect(interview.text('Free with a grant')).toBeVisible();
  await interview.button('Copy summary').click();
  const copied = await page.evaluate(() => window.copied);
  expect(copied).toContain('A grant');
  expect(copied).not.toMatch(/Loan price|10%|Not checked yet/);
});

// AC: 003.1
test('L2-003: notice an existing download finishing without starting a session', async ({ page, interview }) => {
  await interview.open([], 'downloading');
  await expect(interview.model).toHaveText('Downloading the model');
  await interview.draft.fill('Keep this draft');
  await page.evaluate(() => { window.LanguageModel.availability = async () => 'available'; });
  await expect(interview.start).toBeVisible({ timeout: 3500 });
  await expect(interview.draft).toHaveValue('Keep this draft');
  expect(await page.evaluate(() => window.starts)).toBe(0);
});
