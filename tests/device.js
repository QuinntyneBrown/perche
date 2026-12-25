// Simulate the browser's local model and share the page helpers across acceptance tests.
import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

export const decision = (id, title, question, recommendation, dependsOn = []) =>
  ({ id, title, question, recommendation, dependsOn });
export const first = {
  decisions: [
    decision('who', 'First audience', 'Who will you reach first?', 'Start with five local café owners.'),
    decision('what', 'Success signal', 'What would count as demand?', 'Ask for two paid trials.'),
    decision('cost', 'First price', 'What price will you test?', 'Offer a $20 pilot.', ['who', 'what'])
  ], clarify: [], retire: [], summary: ''
};
export const followUp = { ...first, decisions: [
  decision('cost', 'First price', 'What would café owners pay for a pilot?', 'Test $40.', ['who', 'what'])
] };
export const final = { ...first, decisions: [], summary: 'Test a paid pilot with local café owners.' };

export async function device(page, outputs, status = 'available') {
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

export const button = (page, name) => page.getByRole('button', { name, exact: true });
export const draft = page => page.getByRole('textbox', { name: 'Your draft' });
export const start = page => button(page, 'Start the interview');
export const next = page => button(page, 'Send answers');
export async function layout(page, name) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (process.env.CAPTURE) await page.screenshot({
    path: test.info().outputPath(name + '.png'), fullPage: true, animations: 'disabled'
  });
}
export async function accessible(page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
}

// Answer the whole scripted interview and stop at the confirmed summary.
export async function settle(page, { idea = 'Booking tool', answer = 'yes', assumptions = [], outputs = [] } = {}) {
  const only = { ...first, decisions: [decision('who', 'First audience', 'Who first?', 'Five cafés.')] };
  await device(page, [only, { ...final, assumptions }, ...outputs]);
  await draft(page).fill(idea);
  await start(page).click();
  await page.getByRole('textbox').fill(answer);
  await next(page).click();
  await button(page, 'Yes, confirm this').click();
}
export const widths = [320, 375, 575, 576, 767, 768, 991, 992, 1023, 1024, 1199, 1200, 1440];
export async function clipboard(page, denied = false) {
  await page.addInitScript(denied => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(value) { if (window.denied ?? denied) throw Error('denied'); window.copied = value; }
  } }), denied);
}
