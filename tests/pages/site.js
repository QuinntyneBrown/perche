export class SitePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.alert = page.getByRole('alert');
    this.dialog = page.getByRole('dialog');
    this.body = page.locator('body');
    this.main = page.locator('main');
    this.fields = page.getByRole('textbox');
    this.injectedImage = page.locator('img[src=x]');
  }

  button(name) { return this.page.getByRole('button', { name, exact: true }); }
  text(value) { return this.page.getByText(value); }
  title(name) { return this.page.getByRole('heading', { name }); }
  field(name) { return this.page.getByRole('textbox', { name }); }
}

export class ContactPage extends SitePage {
  constructor(page) {
    super(page);
    this.email = page.getByLabel('Email');
    this.person = page.getByLabel('Name (optional)');
    this.summary = page.getByLabel('What you’ll send');
    this.send = this.button('Send to Quinn');
    this.navigation = page.getByRole('navigation').getByRole('link');
    this.markup = page.locator('main b');
    this.fallback = page.getByRole('link', { name: /@/ });
  }

  open() { return this.page.goto('/contact.html'); }

  async fill(email, name, summary) {
    await this.email.fill(email);
    await this.person.fill(name);
    await this.summary.fill(summary);
  }
}

export class PlanPage extends SitePage {
  constructor(page) {
    super(page);
    this.openPlan = this.button('Get a build plan');
    this.prompt = page.locator('.step textarea');
    this.before = page.locator('.before');
    this.allPrompts = page.getByLabel('Prompts to copy');
    this.contactLink = page.getByRole('link', { name: 'Open the contact page' });
    this.talk = this.button('Talk to Quinn');
    this.copy = this.button('Copy prompt');
    this.copyAll = this.button('Copy all');
  }

  step(name) { return this.page.getByRole('button', { name }); }

  async contactVia(action) {
    const tab = this.page.context().waitForEvent('page');
    await action();
    return new ContactPage(await tab);
  }
}
