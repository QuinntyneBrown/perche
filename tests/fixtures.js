import { GalleryPage } from './pages/gallery.js';
import { test as base } from '@playwright/test';
import { InterviewPage } from './pages/interview.js';
import { ContactPage, PlanPage } from './pages/site.js';

export { expect } from '@playwright/test';
export const test = base.extend({
  // Covers popups, reloads and visual tests as well as the primary tab.
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      // Page-specific scripts may have installed their scenario first.
      if (Object.getOwnPropertyDescriptor(window, 'LanguageModel')?.configurable === false) return;
      Object.defineProperty(window, 'LanguageModel', {
        configurable: true,
        value: {
          simulated: true,
          availability: async () => 'unavailable',
          create: async () => { throw Error('No Prompt API scenario configured'); }
        }
      });
    });
    await use(context);
  },
  gallery: async ({ page }, use) => use(new GalleryPage(page)),
  interview: async ({ page }, use) => use(new InterviewPage(page)),
  plan: async ({ page }, use) => use(new PlanPage(page)),
  contact: async ({ page }, use) => use(new ContactPage(page))
});
