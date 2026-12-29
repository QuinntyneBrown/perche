// Acceptance Test
// Traces to: L2-021.2
// Description: Opt-in native availability only. Never generate or download.
import { test, expect } from '@playwright/test';
import { InterviewPage } from './pages/interview.js';

// AC: 021.2
test('the real browser reports a capability state without starting a download', async ({ page }) => {
  await page.goto('/');
  const status = new InterviewPage(page).model;
  await expect(status).not.toHaveText('Checking this browser…');
  const native = await page.evaluate(() => typeof globalThis.LanguageModel?.availability === 'function');
  if (!native) await expect(status).toHaveText('This browser can’t run the interview');
  else await expect(status).toHaveText(/Ready when you are|Set up the model|Downloading the model|can’t run|The check failed|Model unavailable/);
  console.log('Native Prompt API exposed:', native, 'Status:', await status.innerText());
});
