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
            if (output === 'error') throw Error('Generation');
            return JSON.stringify(output);
          },
          destroy() {}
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
const next = page => button(page, 'Continue');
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
  await expect(page.getByRole('heading', { name: 'Round 1' })).toBeFocused();
  const answers = page.getByRole('textbox');
  await expect(answers).toHaveCount(2);
  await expect(page.getByText('First price')).toBeHidden();
  await layout(page, 'round');
  await accessible(page);
  await button(page, 'Accept recommendation').first().press('Enter');
  await expect(answers.first()).toHaveValue('Yes');
  await answers.nth(1).fill('Three deposits');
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
  await button(page, 'Confirm summary').click();
  await expect(page.getByRole('heading', { name: 'Summary confirmed' })).toBeVisible();
  expect(await page.evaluate(() => window.inputs.length)).toBe(3);
  expect(requests).toEqual([]);
  await button(page, 'New interview').click();
  await expect(draft(page)).toHaveValue('');
});

test('partial answers, revision and reset preserve the correct decisions', async ({ page }) => {
  await device(page, [first, { ...followUp, decisions: [] }, followUp, final, followUp]);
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
  await button(page, 'Edit First audience').click();
  await page.getByRole('textbox').fill('Bookshops');
  await button(page, 'Update answer').click();
  await expect(page.getByRole('textbox')).toHaveCount(1);
  await expect(page.getByText('First price')).toBeVisible();
  await button(page, 'Start over').click();
  await page.keyboard.press('Escape');
  await expect(page.getByText('First price')).toBeVisible();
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
  await expect(page.getByText('Round 1')).toBeVisible();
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
  await expect(page.getByRole('alert')).toContainText('try again');
  await expect(fields.first()).toHaveValue('Shops');
  await expect(fields.last()).toHaveValue('Yes');
  await next(page).click();
  await expect(page.getByText('Round 2')).toBeVisible();
});

test('help and dark mode work by keyboard', async ({ page }) => {
  await device(page, []);
  await button(page, 'Use dark theme').press('Enter');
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
