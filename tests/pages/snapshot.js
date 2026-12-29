import { GalleryPage } from './gallery.js';

export class SnapshotPage extends GalleryPage {
  async capture() {
    const page = this.page;
    await page.evaluate(async () => {
      document.activeElement.blur();
      window.scrollTo(0, 0);
      await document.fonts.ready;
      // Give both pages a fresh paint after fonts and modal focus have settled.
      document.body.style.visibility = 'hidden';
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      document.body.style.visibility = '';
      await Promise.all([...document.images].map(img => img.decode()));
    });
    return page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
  }

  state() {
    return this.page.evaluate(() => {
      const { screen, state } = document.querySelector('#surface').dataset;
      const I = window.percheInterview;
      const v = I.start(screen, state);
      if (v.s) {
        const s = v.s;
        const summary = window.percheViews.summary(s);
        v.s = {
          draft: s.draft, round: s.round, replies: s.replies, gaps: s.gaps, note: s.note,
          rows: I.map(s), questions: I.questions(s), claims: summary.claims, line: summary.line,
          affected: Object.fromEntries(I.map(s).map(d => [d.id, I.relatives(s, d.id)]))
        };
      }
      return v;
    });
  }

  render(state) {
    return this.page.evaluate(async data => {
      const { render } = await import('/ui.js');
      document.querySelector('#surface').innerHTML = render(data);
      document.querySelector('dialog')?.showModal();
    }, state);
  }
}
