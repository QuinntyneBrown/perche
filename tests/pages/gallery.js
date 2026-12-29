import { SitePage } from './site.js';

export class GalleryPage extends SitePage {
  constructor(page) {
    super(page);
    this.links = page.locator('a[href*=".html"]');
    this.states = page.locator('.stages .state-list a');
    this.tryInterview = page.getByRole('link', { name: 'Try the interview' });
    this.dialogFocus = page.locator('dialog :focus');
    this.count = page.locator('.tally strong');
  }

  open(path) { return this.page.goto(new URL(path, new URL('../../docs/mocks/', import.meta.url)).href); }
  example(key) { return this.page.locator('[data-action="example-' + key + '"]'); }

  inspect(mode) {
    return this.page.evaluate((mode) => {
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
  }
}
