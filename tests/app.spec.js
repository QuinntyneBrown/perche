// Acceptance Test
// Traces to: L2-001 through L2-025
// Description: Exercise the private interview on desktop and phone.
import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const decision = (id, title, question, recommendation, dependsOn = []) =>
  ({ id, title, question, recommendation, dependsOn });
const first = {
  decisions: [
    decision('who', 'First audience', 'Who will you reach first?', 'Start with five local café owners.'),
    decision('what', 'Success signal', 'What would count as demand?', 'Ask for two paid trials.'),
    decision('cost', 'First price', 'What price will you test?', 'Offer a $20 pilot.', ['who', 'what'])
  ], clarify: [], retire: [], summary: ''
};
const followUp = { ...first, decisions: [
  decision('cost', 'First price', 'What would café owners pay for a pilot?', 'Test $40.', ['who', 'what'])
] };
const final = { ...first, decisions: [], summary: 'Test a paid pilot with local café owners.' };

async function device(page, outputs, status = 'available') {
  await page.addInitScript(({ outputs, status }) => {
    window.inputs = [];
    window.starts = 0;
    window.destroyed = 0;
    const model = {
      availability: async () => status,
      async create({ monitor, signal }) {
        window.starts++;
        if (status.startsWith('download')) {
          monitor({ addEventListener(_, notify) { notify({ loaded: 0.36 }); } });
          await new Promise((resolve, reject) => {
            window.finishDownload = () => { status = 'available'; resolve(); };
            signal.addEventListener('abort', () => reject(signal.reason));
          });
        }
        if (outputs[0] === 'setup failure') { outputs.shift(); throw Error('Device'); }
        return {
          async prompt(text) {
            window.inputs.push(text);
            const output = outputs.shift();
            if (output === 'wait') return new Promise(resolve => {
              window.release = () => resolve(JSON.stringify(outputs.shift()));
            });
            if (output === 'error') throw Error('Generation');
            return JSON.stringify(output);
          },
          destroy() { window.destroyed++; }
        };
      }
    };
    Object.defineProperty(window, 'LanguageModel', { value: status === 'missing' ? undefined : model });
  }, { outputs, status });
  await page.goto('/');
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const draft = page => page.getByRole('textbox', { name: 'Your draft' });
const start = page => button(page, 'Start the interview');
const next = page => button(page, 'Send answers');
async function layout(page, name) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (process.env.CAPTURE) await page.screenshot({
    path: test.info().outputPath(name + '.png'), fullPage: true, animations: 'disabled'
  });
}
async function accessible(page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
}

test('keyboard interview waits, adapts, reviews and confirms without requests', async ({ page }) => {
  await device(page, [first, followUp, final]);
  await layout(page, 'start');
  await accessible(page);
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await draft(page).fill('Should I build a booking tool?');
  await draft(page).press('Control+Enter');
  await expect(page.getByRole('heading', { name: '2 questions you can answer now' })).toBeFocused();
  const answers = page.getByRole('textbox');
  await expect(answers).toHaveCount(2);
  await expect(page.locator('.prompt')).not.toContainText(['What price will you test?']);
  await layout(page, 'round');
  await accessible(page);
  await answers.first().fill('My audience');
  await button(page, 'Yes, question 1').press('Enter');
  await expect(answers).toHaveCount(1);
  await button(page, 'Change, question 1').press('Enter');
  await expect(answers.first()).toHaveValue('My audience');
  await button(page, 'Yes, question 1').click();
  await answers.first().fill('Three deposits');
  await expect(page.getByText('2 of 2 answered')).toBeVisible();
  expect(await page.evaluate(() => window.inputs.length)).toBe(1);
  await next(page).click();
  await expect(page.getByText('What would café owners pay for a pilot?')).toBeVisible();
  await expect(answers).toHaveCount(1);
  const update = await page.evaluate(() => JSON.parse(window.inputs[1]));
  expect(update.decisions[0].answer).toBe(first.decisions[0].recommendation);
  expect(update.decisions[1].reply).toBe('Three deposits');
  await answers.fill('yes');
  await answers.press('Control+Enter');
  await expect(page.getByText(final.summary)).toBeVisible();
  await expect(page.getByText('Three deposits')).toBeVisible();
  await layout(page, 'review');
  await accessible(page);
  await button(page, 'Yes, confirm this').click();
  await expect(page.getByRole('heading', { name: 'That’s settled.' })).toBeVisible();
  expect(await page.evaluate(() => window.inputs.length)).toBe(3);
  expect(requests).toEqual([]);
  await button(page, 'Start a new draft').click();
  await expect(draft(page)).toHaveValue('');
});

test('partial answers, revision and reset preserve the correct decisions', async ({ page }) => {
  await device(page, [first, { ...followUp, decisions: [] }, followUp, final, final]);
  await button(page, 'Decision Taking a smaller salary to lead a team').click();
  await expect(draft(page)).toBeFocused();
  await start(page).click();
  await next(page).click();
  await expect(page.getByRole('alert')).toContainText('at least one');
  await page.getByRole('textbox').first().fill('yes');
  await next(page).click();
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByText('What would count as demand?')).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.getByRole('textbox').fill('Yes');
    await next(page).click();
  }
  await button(page, 'Change First audience').click();
  await page.getByRole('textbox').fill('Bookshops');
  await button(page, 'Update answer').click();
  await expect(page.getByRole('status')).toContainText('First price');
  await button(page, 'Ask me again').click();
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: /café owners pay/ })).toBeVisible();
  await button(page, 'Start over').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: /café owners pay/ })).toBeVisible();
  await button(page, 'Start over').click();
  await button(page, 'Clear answers').click();
  await expect(draft(page)).toHaveValue(/smaller company/);
});

test('setup is opt-in, progress is visible and cancellation preserves the draft', async ({ page }) => {
  await device(page, [first], 'downloadable');
  await draft(page).fill('My plan');
  await button(page, 'On-device AI').click();
  expect(await page.evaluate(() => window.starts)).toBe(0);
  await button(page.getByRole('dialog'), 'Download the model').click();
  await expect(page.getByText(/36%/)).toBeVisible();
  await button(page, 'Stop download').click();
  await expect(draft(page)).toHaveValue('My plan');
  await button(page, 'On-device AI').click();
  await button(page.getByRole('dialog'), 'Download the model').click();
  await draft(page).fill('Edited during setup');
  await page.evaluate(() => window.finishDownload());
  await expect(start(page)).toBeVisible();
  expect(await page.evaluate(() => window.inputs)).toEqual([]);
  await start(page).click();
  expect(await page.evaluate(() => JSON.parse(window.inputs[0]).idea)).toBe('Edited during setup');
  await expect(page.getByText('2 questions you can answer now')).toBeVisible();
});

test('missing model gives clear guidance and preserves the draft at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await device(page, [], 'missing');
  await expect(page.getByText('This browser can’t run the interview')).toBeVisible();
  await draft(page).fill('A'.repeat(1000));
  await layout(page, 'narrow');
  await button(page, 'Device requirements').click();
  await expect(page.getByRole('dialog')).toContainText('desktop Chrome');
  await layout(page, 'support');
  await accessible(page);
  await page.keyboard.press('Escape');
  await expect(draft(page)).toHaveValue('A'.repeat(1000));
});

test('setup and generation errors retain text, safely render replies and allow retry', async ({ page }) => {
  await device(page, ['setup failure', first, 'error', followUp]);
  const text = '<img src=x onerror=alert(1)>';
  await draft(page).fill(text);
  await start(page).click();
  await expect(page.getByRole('alert')).toContainText('start');
  await expect(draft(page)).toHaveValue(text);
  await button(page, 'Try again').click();
  await expect(page.locator('img[src=x]')).toHaveCount(0);
  const fields = page.getByRole('textbox');
  await fields.first().fill('Shops');
  await fields.last().fill('Yes');
  await next(page).click();
  await expect(page.getByRole('alert')).toContainText('replies');
  await expect(fields.first()).toHaveValue('Shops');
  await expect(fields.last()).toHaveValue('Yes');
  await button(page, 'Send again').click();
  await expect(page.getByText('1 question you can answer now')).toBeVisible();
});

test('help and dark mode work by keyboard', async ({ page }) => {
  await device(page, []);
  await button(page, 'perche · Use dark theme').press('Enter');
  // Measure the selected theme after the button colors finish transitioning.
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  await layout(page, 'dark');
  await accessible(page);
  await button(page, 'How it works').press('Enter');
  await expect(page.getByRole('dialog')).toContainText('English');
  await page.keyboard.press('Escape');
  await expect(button(page, 'How it works')).toBeFocused();
});

test('the real browser reports a capability state without starting a download', async ({ page }) => {
  await page.goto('/');
  const status = page.locator('#status');
  await expect(status).not.toHaveText('Checking this browser');
  const native = await page.evaluate(() => typeof globalThis.LanguageModel?.availability === 'function');
  if (!native) await expect(status).toHaveText('This browser can’t run the interview');
  else await expect(status).toHaveText(/Ready when you are|Set up the model|Downloading the model|can’t run|Couldn’t check/);
  console.log('Native Prompt API exposed:', native, 'Status:', await status.innerText());
  await layout(page, 'native');
});

test('L2-001, L2-022: validate and restore original text exactly', async ({ page }) => {
  await device(page, []);
  await start(page).click();
  await expect(draft(page)).toBeFocused();
  await expect(draft(page)).toHaveAttribute('aria-invalid', 'true');
  const text = '  My draft\nLine two ';
  await draft(page).fill(text);
  await button(page, 'Plan Moving a team to six-week cycles').click();
  await button(page, 'Replace draft').click();
  await expect(draft(page)).toHaveValue(/six-week/);
  await button(page, 'Put my draft back').click();
  await expect(draft(page)).toHaveValue(text);
});

test('L2-002–004, L2-012: type through probe, copy, recheck and recover a download', async ({ page }) => {
  await page.addInitScript(() => {
    let checks = 0, attempts = 0;
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(value) {
      if (window.copied) throw Error();
      window.copied = value;
    } } });
    Object.defineProperty(window, 'LanguageModel', { value: {
      availability: () => ++checks === 1 ? new Promise(resolve => { window.checked = resolve; }) : 'downloadable',
      async create({ monitor }) {
        monitor({ addEventListener(_, notify) { notify({ loaded: .64 }); } });
        if (!attempts++) throw Error();
        return { destroy() {} };
      }
    } });
  });
  await page.goto('/');
  await expect(button(page, 'Copy draft')).toHaveCount(0);
  const proposal = '  test\nsecond line ';
  await draft(page).fill(proposal);
  await page.evaluate(() => window.checked('unknown'));
  await button(page, 'Copy draft').click();
  expect(await page.evaluate(() => window.copied)).toBe(proposal);
  await button(page, 'Copy draft').click();
  await button(page, 'Select draft').click();
  expect(await draft(page).evaluate(el => el.selectionEnd - el.selectionStart)).toBe(proposal.length);
  await button(page, 'Check again').click();
  await button(page, 'Download the model').click();
  await expect(page.getByText(/64%/)).toBeVisible();
  await draft(page).fill('edited');
  await button(page, 'Try the download again').click();
  await expect(start(page)).toBeVisible();
  await expect(draft(page)).toHaveValue('edited');
});

test('L2-007–009, L2-023: inspect and reopen a chain without losing an independent reply', async ({ page }) => {
  const plan = { ...first, decisions: [...first.decisions,
    decision('offer', 'Offer', 'Which offer?', 'Trial', ['cost']),
    decision('more', 'Next', 'Next step?', 'Ask', ['offer']),
    decision('old', 'Obsolete', 'Obsolete?', 'Skip', ['offer'])] };
  const unchanged = { ...first, decisions: [] };
  await device(page, [plan, { ...followUp, retire: ['old'] }, unchanged, unchanged, unchanged, unchanged, unchanged]);
  await draft(page).fill('test');
  await start(page).click();
  for (const n of [1, 2, 3, 4]) {
    await button(page, 'Yes, question ' + n).click();
    if (n !== 1) await next(page).click();
  }
  await page.getByRole('textbox').fill('preserve me');
  if (page.viewportSize().width < 1024) await page.getByText('4 of 5 settled').click();
  await button(page, 'Inspect decisions').click();
  await expect(page.getByText('No longer needed: Obsolete.')).toBeVisible();
  await button(page, 'Reopen First audience · affects 3 other decisions').click();
  await expect(page.getByText('1 of 5 settled')).toBeVisible();
  await expect(button(page, 'Yes, question 1')).toBeVisible();
  await expect(page.getByText(/Still open/)).toBeVisible();
  for (const n of [1, 3, 4]) {
    await button(page, 'Yes, question ' + n).click();
    await next(page).click();
  }
  await expect(page.getByRole('textbox')).toHaveValue('preserve me');
});

test('L2-008, L2-009, L2-013: stop a late turn, reject and redirect a proposal', async ({ page }) => {
  const retry = { ...first, decisions: [
    decision('what', 'Success signal', 'How will schools show demand?', 'Get a signed order.')] };
  const price = { ...first, decisions: [
    decision('cost', 'First price', 'What can schools pay?', 'Test $30.', ['who', 'what'])] };
  await device(page, ['wait', first, first, 'wait', followUp, retry, price]);
  await draft(page).fill('pilot');
  await start(page).click();
  await button(page, 'Back to draft').click();
  await page.evaluate(() => window.release());
  await expect(draft(page)).toHaveValue('pilot');
  await start(page).click();
  const fields = page.getByRole('textbox');
  await fields.first().fill('Schools');
  await fields.last().fill('no');
  await next(page).click();
  await expect(fields.first()).toBeDisabled();
  await button(page, 'Stop').click();
  await page.evaluate(() => window.release());
  await expect(fields.first()).toHaveValue('Schools');
  await next(page).click();
  await expect(page.getByText('Get a signed order.')).toBeVisible();
  await expect(fields).toHaveCount(1);
  await fields.fill('yes');
  await next(page).click();
  await expect(page.getByRole('heading', { name: /What can schools pay/ })).toBeVisible();
  await expect(fields).toHaveCount(1);
});

test('L2-005, L2-010–012, L2-024–025: correct, retry, keep, copy and withdraw consent', async ({ page }) => {
  const assumptions = [{ claim: 'Designers will pay.', test: 'Ask five readers for preorders.' }];
  const review = { ...final, summary: 'Preorders test demand but delay launch.', assumptions };
  const extra = { ...first, decisions: [decision('new', 'Channels', 'Where?', 'Local')] };
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(value) { if (window.savedSummary) throw Error(); window.savedSummary = value; }
  } }));
  await device(page, [first, followUp, review, 'error', review, extra, final]);
  await draft(page).fill('Paid newsletter');
  await start(page).click();
  for (const n of [1, 2, 3]) {
    await button(page, 'Yes, question ' + n).click();
    if (n !== 1) await next(page).click();
  }
  await expect(page.getByText(assumptions[0].test)).toBeVisible();
  const change = button(page, 'Change First audience');
  await change.click();
  const field = page.getByRole('textbox', { name: 'First audience' });
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(change).toBeFocused();
  await change.click();
  await field.fill('not sure');
  await field.press('Control+Enter');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await field.fill('  Designers  ');
  await field.press('Meta+Enter');
  await expect(page.getByRole('alert')).toContainText('edit');
  await expect(field).toHaveValue('  Designers  ');
  await button(page, 'Try again').click();
  await expect(button(page, 'Ask me again')).toBeFocused();
  await button(page, 'Keep those answers').click();
  await expect(change).toBeFocused();
  await expect(page.getByText('In your words')).toBeVisible();
  await button(page, 'Yes, confirm this').click();
  await button(page, 'Copy summary').click();
  expect(await page.evaluate(() => window.savedSummary)).toMatch(/Draft.*Paid newsletter.*Decided.*First audience.*Designers.*Not checked yet.*preorders/s);
  await button(page, 'Copy summary').click();
  await expect(page.getByRole('alert')).toContainText('manually');
  await button(page, 'Make a correction').click();
  await change.click();
  await field.fill('Builders');
  await button(page, 'Update answer').click();
  await expect(button(page, 'Yes, confirm this')).toHaveCount(0);
  await button(page, 'Answer now').click();
  await button(page, 'Yes, question 4').click();
  await next(page).click();
  await expect(page.getByText('What nobody has checked')).toHaveCount(0);
  await button(page, 'Yes, confirm this').click();
  await expect(page.getByRole('heading', { name: 'That’s settled.' })).toBeFocused();
});

test('L2-014–019: keyboard, accessibility tree, wrapping, privacy and reload', async ({ page, context }) => {
  const marker = 'private-idea-987';
  const reply = 'private-reply-765' + 'a'.repeat(1900);
  const leaks = [];
  page.on('request', request => {
    const contents = [request.url(), JSON.stringify(request.headers()), request.postData()].join(' ');
    if (contents.includes(marker) || contents.includes(reply) || !request.url().startsWith('http://127.0.0.1:4174/')) leaks.push('request');
  });
  page.on('console', message => {
    if (message.text().includes(marker) || message.text().includes(reply)) leaks.push('console');
  });
  const plain = { ...first, decisions: [decision('a', 'A', '<img src=x onerror=alert(1)>', 'Test')] };
  await device(page, [plain, final]);
  const widths = [320, 375, 575, 576, 767, 768, 991, 992, 1023, 1024, 1199, 1200, 1440];
  async function matrix(stage) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 812 });
      await layout(page, stage + width);
      if (stage === 'round') {
        await expect(page.locator('[data-map]')).toHaveJSProperty('open', width >= 1024);
      }
      if (stage === 'round' || stage === 'review') {
        const bar = page.locator('.dock .action');
        await expect(bar).toBeInViewport({ ratio: 1 });
      }
    }
  }
  await draft(page).fill(marker + 'b'.repeat(3000));
  await matrix('draft');
  await draft(page).press('Control+Enter');
  await expect(page.locator('img[src=x]')).toHaveCount(0);
  const field = page.getByRole('textbox', { name: 'Or answer 1 in your own words' });
  await expect(field).toHaveAccessibleDescription(/<img src=x.*Test/);
  await field.fill(reply);
  await matrix('round');
  const map = page.locator('[data-map]');
  await expect(map).toMatchAriaSnapshot('- group:\n  - button "0 of 1 settled" [expanded]\n  - list');
  await map.locator('summary').press('Space');
  await expect(map.locator('ul')).toBeHidden();
  await expect(map.locator("summary")).toHaveAttribute("aria-expanded", "false");
  await field.press('Control+Enter');
  await matrix('review');
  await button(page, 'Yes, confirm this').press('Enter');
  await matrix('confirmed');
  expect(await page.evaluate(async () => [
    localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    (await caches.keys()).length, document.cookie, location.pathname + location.search + location.hash
  ])).toEqual([0, 0, 0, 0, '', '/']);
  const other = await context.newPage();
  await other.goto('/');
  await expect(draft(other)).toHaveValue('');
  await page.reload();
  await expect(draft(page)).toHaveValue('');
  expect(leaks).toEqual([]);
});

test('L2-020: busy feedback is immediate and repeated submissions have one owner', async ({ page }) => {
  await device(page, [first, 'wait', followUp]);
  await draft(page).fill('A plan');
  const times = await page.evaluate(() => {
    const times = [];
    for (let i = 0; i < 20; i++) {
      const before = performance.now();
      document.querySelector('#setup-actions button').click();
      if (document.querySelector('#status').innerText === 'Reading your draft') times.push(performance.now() - before);
      document.querySelector('#setup-actions button').click();
    }
    return times;
  });
  expect(times.filter(t => t < 200).length).toBeGreaterThanOrEqual(19);
  expect(await page.evaluate(() => [window.starts, window.destroyed])).toEqual([20, 20]);
  await start(page).click();
  await button(page, 'Yes, question 1').click();
  await button(page, 'Yes, question 2').click();
  await next(page).evaluate(send => { for (let i = 0; i < 10; i++) send.click(); });
  expect(await page.evaluate(() => window.inputs.length)).toBe(2);
  await page.evaluate(() => window.release());
  await expect(page.locator('#answer-3')).toBeVisible();
  expect(await page.evaluate(() => [window.starts, window.destroyed])).toEqual([22, 22]);
});
