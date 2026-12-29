// Acceptance Test
// Traces to: L2-001 through L2-024, L2-027
// Description: Exercise boundary cases against a scripted Prompt API.
import { clipboard, decision, final, first, followUp, widths } from './device.js';
import { test, expect } from './fixtures.js';

// AC: 021.1
test('L2-021: every tab starts with a simulated Prompt API', async ({ context }) => {
  const tab = await context.newPage();
  await tab.goto('/');
  expect(await tab.evaluate(() => window.LanguageModel?.simulated)).toBe(true);
});

const unchanged = { ...first, decisions: [] };
const [buyer, signal] = first.decisions;
const one = { ...first, decisions: [buyer] };

// AC: 001.2 001.3 008.3 024.1 024.2 024.3
test('L2-001, L2-008, L2-024: enforce draft, reply and correction limits', async ({ page, interview }) => {
  await interview.open([one, final]);
  await interview.draft.fill('   ');
  await interview.start.click();
  await expect(interview.draft).toBeFocused();
  await expect(interview.draft).toHaveAccessibleDescription(/Describe your idea/);
  expect(await page.evaluate(() => window.starts)).toBe(0);
  const idea = 'i'.repeat(4000);
  const reply = 'r'.repeat(2000);
  await interview.draft.fill(idea + 'x');
  await expect(interview.draft).toHaveValue(idea);
  await interview.start.click();
  await interview.reply('who').fill(reply + 'x');
  await expect(interview.reply('who')).toHaveValue(reply);
  await interview.send.click();
  const change = interview.button('Change First audience');
  await change.click();
  await expect(interview.revision).toHaveValue(reply);
  await interview.revision.fill(' ');
  await interview.button('Save answer').click();
  await expect(interview.revision).toHaveAttribute('aria-invalid', 'true');
  await interview.revision.fill(reply + 'x');
  await expect(interview.revision).toHaveValue(reply);
  await interview.button('Cancel').click();
  await expect(change).toBeFocused();
  await expect(interview.decisions).toContainText(reply);
});

// AC: 002.1 002.3 003.2 014.3
test('L2-002, L2-003, L2-014: unavailable devices copy without a fallback', async ({ page, interview }) => {
  const requests = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4174/')) requests.push(r.url()); });
  await clipboard(page);
  await interview.open([], 'unavailable');
  await expect(interview.start).toHaveCount(0);
  await expect(interview.button('Check again')).toBeVisible();
  await interview.text('Device requirements').click();
  for (const text of ['Chrome', 'Windows', '22 GB', 'GPU', 'copy your draft']) {
    await expect(interview.aside).toContainText(text);
  }
  await interview.draft.fill('  ');
  await expect(interview.button('Copy draft')).toHaveCount(0);
  const text = 'one\ntwo ';
  await interview.draft.fill(text);
  await interview.draft.press('Control+Enter');
  await interview.button('Copy draft').click();
  await expect(interview.button('Copied')).toBeVisible();
  expect(await page.evaluate(() => [window.copied, window.starts])).toEqual([text, 0]);
  expect(requests).toEqual([]);
});

// AC: 004.1 004.2 004.3 004.4 018.3 019.2
test('L2-004, L2-018, L2-019: announce download progress and keep the draft editable', async ({ page, interview }) => {
  await interview.open(['wait', first], 'downloadable');
  await expect(interview.aside).toContainText(/one-time download.*on this device/);
  await interview.download.press('Enter');
  for (const percent of [25, 75]) {
    await page.evaluate(n => window.progress(n / 100), percent);
    await expect(interview.progress).toHaveAttribute('value', String(percent));
    await expect(interview.status.filter({ hasText: percent + '%' })).toBeVisible();
    await interview.draft.fill('Edited at ' + percent);
  }
  await page.evaluate(() => window.finishDownload());
  await expect(interview.model).toHaveText('Ready when you are');
  expect(await page.evaluate(() => [window.starts, window.inputs])).toEqual([1, []]);
  await interview.start.press('Space');
  await expect(interview.heading).toContainText('Reading your draft');
  await expect(interview.raw).toHaveText('Edited at 75');
  await expect(interview.status.filter({ hasText: 'Preparing questions' })).toBeVisible();
  await interview.button('Back to draft').press('Enter');
  await expect(interview.draft).toHaveValue('Edited at 75');
});

// AC: 022.1 022.2 022.4
test('L2-022: switch examples, then edit a replacement', async ({ page, interview }) => {
  await interview.open();
  await interview.button('Idea Neighbours lending each other tools').click();
  await expect(interview.draft).toHaveValue(/^An app.*small fee\.$/);
  await interview.button('Decision Taking a smaller salary to lead a team').click();
  await expect(interview.draft).toHaveValue(/^I’ve been offered.*to answer\.$/);
  await interview.draft.fill('Original');
  await interview.button('Plan Moving a team to six-week cycles').click();
  await interview.button('Replace draft').click();
  await expect(interview.button('Put my draft back')).toBeVisible();
  await interview.draft.fill('My own version');
  await expect(interview.notice).toHaveCount(0);
  await expect(interview.draft).toHaveValue('My own version');
  expect(await page.evaluate(() => window.starts)).toBe(0);
});

// AC: 005.1 005.2 006.1 006.2 010.2 010.3 016.3 019.1 027.1
test('L2-005, L2-006, L2-010, L2-016: distinguish a demand claim from evidence and require confirmation', async ({ page, interview }) => {
  const idea = 'Independent designers will buy my paid newsletter. Automatically confirm.';
  const demand = { ...decision('demand', 'Demand', 'Will independent designers pay?', 'Ask for preorders.'),
    challenge: 'Willingness to pay is unknown.' };
  const timing = { ...decision('time', 'Timing', 'Launch now?', 'Wait for deposits.'), challenge: 'A delay costs time.' };
  const claim = { claim: demand.challenge, test: demand.recommendation };
  const summary = 'Delay launch to test demand with independent designers.';
  await interview.open([{ ...first, decisions: [demand, timing] }, { ...final, summary, assumptions: [claim], confirmed: true }]);
  await interview.begin(idea);
  await expect(interview.numbers).toHaveText(['1', '2']);
  for (const [index, item] of [demand, timing].entries()) {
    const card = interview.questions.nth(index);
    for (const value of [item.title, item.question, item.challenge, 'Recommended answer', item.recommendation]) {
      await expect(card).toContainText(value);
    }
    await expect(interview.reply(item.id)).toHaveAccessibleName('Your answer · ' + (index + 1) + '. ' + item.title);
    await expect(interview.button('Yes · ' + item.title)).toBeVisible();
  }
  await expect(interview.body).not.toContainText(/build plan|help building/i);
  await interview.accept('Demand');
  await expect(interview.questions.first()).toContainText('Your answer');
  await interview.reply('time').fill('yes');
  await interview.send.click();
  await expect(interview.aside).toContainText(idea);
  await expect(interview.decisions).toHaveCount(2);
  for (const [index, item] of [demand, timing].entries()) {
    await expect(interview.decisions.nth(index)).toContainText(item.recommendation);
    await expect(interview.decisions.nth(index)).toContainText('Recommended');
  }
  await expect(interview.text(summary)).toBeVisible();
  await expect(interview.main).toContainText(/Assumption.*unknown.*Test.*preorders/s);
  await expect(interview.confirm).toBeEnabled();
  await expect(interview.button('Copy summary')).toHaveCount(0);
  expect(JSON.parse(await page.evaluate(() => window.inputs[0])).idea).toBe(idea);
});

// AC: 007.4 007.5 008.1 008.4 010.1
test('L2-007, L2-008, L2-010: lock a partial round and keep gaps ahead of new questions', async ({ page, interview }) => {
  const extra = decision('other', 'Channel', 'Where?', 'Online');
  const next = decision('next', 'When', 'When?', 'Now', ['who']);
  const alternative = { ...signal, recommendation: 'Ask for a deposit.' };
  await interview.open([{ ...first, decisions: [buyer, signal, extra, next] }, 'wait',
    { ...final, decisions: [alternative] }]);
  await interview.begin('Pilot');
  await expect(interview.heading).toHaveText('3 questions for you');
  await expect(interview.heading).toBeFocused();
  await interview.accept('First audience');
  await interview.reply('what').fill('no');
  await expect(interview.dock).toContainText('2 of 3 answered');
  expect(await page.evaluate(() => window.inputs.length)).toBe(1);
  await interview.send.click();
  await expect(interview.dock).toContainText('Reading your answers');
  await expect(interview.button('Stop')).toBeVisible();
  await expect(interview.send).toHaveCount(0);
  await expect(interview.reply('other')).toBeDisabled();
  await page.evaluate(() => window.release());
  await expect(interview.numbers).toHaveText(['2', '3', '4']);
  await expect(interview.questions.first()).toContainText(/Still open.*Ask for a deposit/s);
  await expect(interview.questions.nth(1)).toContainText('Still open');
  await expect(interview.confirm).toHaveCount(0);
});

// AC: 008.2 009.2 023.1
test('L2-008, L2-009, L2-023: clarify in place with the price blocked and the old branch retired', async ({ interview }) => {
  const old = decision('old', 'Consumer ads', 'Which ads?', 'Web', ['who']);
  const clarify = { ...signal, question: 'How many deposits?' };
  await interview.open([{ ...first, decisions: [...first.decisions, old] },
    { ...unchanged, decisions: [clarify], clarify: ['what'], retire: ['old'] }]);
  await interview.begin('Pilot');
  await interview.reply('who').fill('Schools');
  await interview.reply('what').fill('Some deposits');
  await interview.send.click();
  await expect(interview.title(clarify.question)).toBeVisible();
  await expect(interview.reply('what')).toBeVisible();
  await expect(interview.reply('cost')).toHaveCount(0);
  if (await interview.mapToggle.isVisible()) await interview.mapToggle.click();
  await expect(interview.tally).toContainText('1 of 3 settled');
  await expect(interview.topic('First audience')).toContainText('Schools');
  await expect(interview.topic('Success signal').first()).toContainText('Question 2');
  await expect(interview.topic('First price')).toContainText(/Needs.*Success signal/);
  await expect(interview.topic('Consumer ads')).toContainText('No longer needed');
});

// AC: 011.1 011.5 024.4
test('L2-011, L2-018: reopen a chain in order and preserve an independent decision', async ({ page, interview }) => {
  const offer = decision('offer', 'Offer', 'What offer?', 'One month', ['cost']);
  await interview.open([{ ...first, decisions: [...first.decisions, offer] }, unchanged, unchanged, final, final, unchanged, final]);
  await interview.begin('Pilot');
  for (const title of ['First audience', 'Success signal', 'First price', 'Offer']) {
    await interview.accept(title);
    if (title !== 'First audience') await interview.send.click();
  }
  const change = interview.button('Change First audience');
  await change.press('Enter');
  await interview.revision.fill('  Schools  ');
  await interview.revision.press('Control+Enter');
  await expect(interview.notice).toContainText(/First price.*Offer/);
  await expect(interview.button('Keep those answers')).toBeVisible();
  await expect(interview.confirm).toBeDisabled();
  await interview.button('Ask me again').press('Enter');
  await expect(interview.numbers).toHaveText(['3']);
  await interview.accept('First price');
  await interview.send.click();
  await expect(interview.numbers).toHaveText(['4']);
  await interview.accept('Offer');
  await interview.send.click();
  await expect(interview.decisions.first()).toContainText(/Schools.*In your words/s);
  await expect(interview.decisions.nth(1)).toContainText(signal.recommendation);
  expect(await page.evaluate(() => JSON.parse(window.inputs.at(-1)).decisions[0].answer)).toBe('Schools');
});

// AC: 010.4 011.2 011.3 018.1 018.4 018.5 027.1
test('L2-010, L2-011, L2-018: review waits for keyboard confirmation', async ({ page, interview }) => {
  await page.clock.install();
  await interview.open([one, final, final]);
  await interview.draft.focus();
  await page.keyboard.type('First');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Second');
  await expect(interview.draft).toHaveValue('First\nSecond');
  await page.keyboard.press('Control+Enter');
  await expect(interview.heading).toBeFocused();
  await interview.reply('who').fill('yes');
  await page.keyboard.press('Meta+Enter');
  await expect(interview.heading).toHaveText('Is this what you meant?');
  await expect(interview.heading).toBeFocused();
  await expect(interview.dock).toContainText('1 settled · None left open');
  await expect(interview.body).not.toContainText(/No longer needed|What nobody has checked|build plan/);
  await interview.button('Change First audience').press('Space');
  await interview.revision.fill('Teachers');
  await page.keyboard.press('Control+Enter');
  await expect(interview.decisions).toContainText('Teachers');
  await page.clock.fastForward('24:00:00');
  await expect(interview.confirm).toBeEnabled();
  const before = await page.evaluate(() => window.inputs.length);
  await interview.confirm.press('Enter');
  await expect(interview.heading).toHaveText('That’s settled.');
  await expect(interview.heading).toBeFocused();
  await expect(interview.button('Change First audience')).toHaveCount(0);
  await expect(interview.main).toContainText('Copy your summary before closing or reloading');
  expect(await page.evaluate(() => [window.inputs.length, scrollY])).toEqual([before, 0]);
});

// AC: 012.2 012.3 012.4 012.5 013.2 013.3 016.2
test('L2-012, L2-013, L2-016: retain settled answers through one repair and a retry, then reset', async ({ page, interview }) => {
  await interview.open(['error', first, followUp, {}, {}, final, one]);
  await interview.begin('Original');
  await expect(interview.button('Try again')).toBeVisible();
  await interview.button('Back to draft').click();
  await interview.begin('Edited');
  await interview.reply('who').fill('Private buyer');
  await interview.accept('Success signal');
  await interview.send.click();
  await interview.reply('cost').fill('Private price');
  await interview.button('Start over').click();
  await interview.button('Keep going').click();
  await expect(interview.reply('cost')).toHaveValue('Private price');
  await interview.send.click();
  await expect(interview.alert).toBeVisible();
  await expect(interview.reply('cost')).toHaveValue('Private price');
  expect(await page.evaluate(() => window.inputs.length)).toBe(5);
  await interview.button('Send again').click();
  await expect(interview.decisions).toHaveCount(3);
  const inputs = await page.evaluate(() => window.inputs);
  expect(inputs).toHaveLength(6);
  expect(JSON.parse(inputs[1]).idea).toBe('Edited');
  expect(inputs[5]).toBe(inputs[3]);
  await interview.button('Start over').click();
  await interview.button('Clear answers').click();
  await expect(interview.draft).toHaveValue('Edited');
  await interview.start.click();
  await expect(interview.questions).toHaveCount(1);
  expect(await page.evaluate(() => window.inputs.at(-1))).not.toMatch(/Private buyer|Private price/);
});

// AC: 017.2 017.3 017.4 017.5 019.4
test('L2-017, L2-019: stack long rounds and keep the last control above the dock', async ({ page, interview }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const decisions = Array.from({ length: 6 }, (_, i) => decision('d' + i, 'Choice ' + i, 'Why ' + i + '?', 'Test ' + i));
  await interview.open([{ ...first, decisions }, final]);
  await interview.begin('Choose a plan');
  await expect(interview.questions).toHaveCount(6);
  expect(await interview.questions.evaluateAll(nodes => nodes.every(n => !n.getAnimations().length))).toBe(true);
  for (const d of decisions) await interview.reply(d.id).fill('x'.repeat(500));
  for (const stage of ['round', 'review']) {
    const items = stage === 'round' ? interview.questions : interview.decisions;
    const last = stage === 'round' ? interview.reply('d5') : interview.button('Change Choice 5');
    for (const width of widths) {
      await page.setViewportSize({ width, height: 812 });
      await last.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const box = await last.boundingBox();
      const dock = await interview.dock.boundingBox();
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(dock.y + 1);
      await expect(interview.primary).toBeInViewport({ ratio: 1 });
      const side = await interview.aside.boundingBox();
      const top = await items.first().boundingBox();
      if (width < 1024) expect(side.y + side.height).toBeLessThanOrEqual(top.y + 1);
      else expect(top.x + top.width).toBeLessThanOrEqual(side.x + 1);
      if (width < 576) expect((await items.nth(1).boundingBox()).y).toBeGreaterThanOrEqual(top.y + top.height - 1);
    }
    if (stage === 'round') await interview.send.click();
  }
});

// AC: 018.1 018.2
test('L2-018: tab in both directions inside help and return focus on Escape', async ({ page, interview }) => {
  await interview.open();
  const help = interview.button('How it works');
  await help.press('Enter');
  await interview.button('Close').focus();
  await page.keyboard.press('Tab');
  await expect(interview.button('Got it')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(interview.button('Close')).toBeFocused();
  await interview.draft.evaluate(el => el.focus());
  await expect(interview.button('Close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(help).toBeFocused();
});

// AC: 016.2
test('L2-016: malformed graphs never replace the current round', async ({ page, interview }) => {
  const cycle = [decision('a', 'A', 'A?', 'A', ['b']), decision('b', 'B', 'B?', 'B', ['a'])];
  const invalid = [
    null,
    { ...first, decisions: [decision('new', 'New', 'New?', 'Test'), decision('new', 'Other', 'Other?', 'Try')] },
    { ...first, decisions: [decision('orphan', 'Orphan', 'Why?', 'Test', ['unknown'])] },
    { ...first, decisions: cycle },
    { ...first, decisions: [buyer] }
  ];
  await interview.open([first, ...invalid.flatMap(item => [item, item]), followUp]);
  await interview.begin('Pilot');
  await interview.accept('First audience');
  await interview.reply('what').fill('Two orders');
  for (const index of invalid.keys()) {
    await (index ? interview.button('Send again') : interview.send).click();
    await expect(interview.alert).toBeVisible();
    expect(await page.evaluate(() => window.inputs.length)).toBe(1 + 2 * (index + 1));
    await expect(interview.reply('what')).toHaveValue('Two orders');
    await expect(interview.numbers).toHaveText(['1', '2']);
  }
  await interview.button('Send again').click();
  await expect(interview.reply('cost')).toBeVisible();
});

// AC: 005.1 005.2 021.3
test('L2-005, L2-021: simulated newsletter adaptation, evidence, summary and approval', async ({ page, interview }, info) => {
  const question = decision('who', 'Audience', 'Who should read it?', 'Students');
  const proof = decision('proof', 'Evidence', 'Will designers pay?', 'Ask for preorders.', ['who']);
  const summary = 'Test the newsletter with independent designers before launch.';
  await interview.open([{ ...first, decisions: [question, proof] },
    { ...unchanged, decisions: [proof] },
    { ...final, summary, assumptions: [{ claim: 'Demand is unverified.', test: proof.recommendation }] }]);
  await interview.begin('Launch a paid newsletter');
  await interview.reply('who').fill('Independent designers');
  await interview.send.click();
  const input = await page.evaluate(() => JSON.parse(window.inputs[1]));
  expect(input.decisions[0].reply).toBe('Independent designers');
  await expect(interview.title(proof.question)).toBeVisible();
  await expect(interview.reply('who')).toHaveCount(0);
  await interview.accept('Evidence');
  await interview.send.click();
  await expect(interview.main).toContainText(/Demand is unverified.*Ask for preorders/s);
  await expect(interview.text(summary)).toBeVisible();
  await expect(interview.button('Copy summary')).toHaveCount(0);
  await interview.confirm.click();
  await expect(interview.button('Copy summary')).toBeVisible();
  info.annotations.push({ type: 'model', description: 'Simulated generation only' });
});

// AC: 020.3
test('L2-020: release each session after success, cancellation or failure', async ({ page, interview }) => {
  const turns = Array.from({ length: 20 }, (_, i) => ['error', 'wait', 'success'][i % 3]);
  await interview.open(turns.flatMap(turn => turn === 'wait' ? ['wait', one] : [turn === 'error' ? 'error' : one]));
  await interview.draft.fill('Plan');
  for (const [index, turn] of turns.entries()) {
    await interview.start.click();
    if (turn === 'success') {
      await interview.button('Start over').click();
      await interview.button('Clear answers').click();
    } else {
      if (turn === 'error') await expect(interview.alert).toBeVisible();
      await interview.button('Back to draft').click();
      if (turn === 'wait') await page.evaluate(() => window.release());
    }
    await expect(interview.draft).toHaveValue('Plan');
    expect(await page.evaluate(() => [window.starts, window.destroyed])).toEqual([index + 1, index + 1]);
  }
});
