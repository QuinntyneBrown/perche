export class IssuesPage {
  constructor(page) {
    this.page = page;
    this.list = page.locator('#issue-list');
    this.rows = page.locator('.issue-row');
    this.stats = page.locator('#stats');
    this.review = page.locator('[data-file="003-review.md"]');
    this.detail = page.locator('#viewer');
    this.completed = page.locator('[data-filter="completed"]');
  }

  dependency(name) { return this.detail.getByRole('link', { name }); }
  open(port) { return this.page.goto('http://127.0.0.1:' + port); }
}
