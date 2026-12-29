import { SitePage } from './site.js';
import { device, first, decision, final } from '../device.js';

export class InterviewPage extends SitePage {
  constructor(page) {
    super(page);
    this.draft = this.field('Your draft');
    this.start = this.button('Start the interview');
    this.send = this.button('Send answers');
    this.confirm = this.button('Yes, confirm this');
    this.download = this.button('Download the model');
    this.dialogDownload = this.dialog.getByRole('button', { name: 'Download the model' });
    this.progress = page.getByRole('progressbar', { name: 'Model download' });
    this.model = page.locator('#model');
    this.questions = page.locator('.question');
    this.numbers = this.questions.locator('.num');
    this.notice = page.locator('.notice');
    this.map = page.locator('#map');
    this.tally = page.locator('.tally :visible').first();
    this.mapToggle = page.getByRole('button', { name: /^Decision map/ });
    this.primary = page.locator('.dock .primary');
    this.dock = page.locator('.dock');
    this.aside = page.locator('aside');
    this.setupError = this.aside.getByRole('alert');
    this.decisions = page.locator('.decision');
    this.revision = page.locator('#revision');
    this.raw = page.locator('.raw');
    this.copyText = page.getByLabel('Summary to copy');
    this.helpIcon = page.locator('header .icon.help');
    this.status = page.getByRole('status');
  }

  open(outputs = [], status) { return device(this.page, outputs, status); }
  reply(id) { return this.page.locator('#reply-' + id); }
  topic(name) { return this.map.locator('section').filter({ hasText: name }); }
  accept(title) { return this.button('Yes · ' + title).click(); }
  acceptNumber(n) {
    return this.questions.filter({ has: this.page.locator('.num', { hasText: new RegExp('^' + n + '$') }) })
      .getByRole('button', { name: /^Yes/ }).click();
  }

  retired(name) { return this.topic(name).getByText('No longer needed'); }

  measureStarts() {
    return this.page.evaluate(async () => {
      const times = [];
      for (let i = 0; i < 20; i++) {
        const before = performance.now();
        document.querySelector('[data-action="start"]').click();
        if (document.querySelector('h1').innerText.includes('Reading your draft')) times.push(performance.now() - before);
        document.querySelector('[data-action="clear"]').click();
        await new Promise(resolve => setTimeout(resolve, 0));
      }
      return times;
    });
  }

  async begin(idea) {
    await this.draft.fill(idea);
    await this.start.click();
  }

  async settle({ idea = 'Booking tool', answer = 'yes', assumptions = [], outputs = [] } = {}) {
    const only = { ...first, decisions: [decision('who', 'First audience', 'Who first?', 'Five cafés.')] };
    await this.open([only, { ...final, assumptions }, ...outputs]);
    await this.begin(idea);
    await this.fields.fill(answer);
    await this.send.click();
    await this.confirm.click();
  }
}
