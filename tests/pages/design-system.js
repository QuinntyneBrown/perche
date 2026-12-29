export class CatalogPage {
  constructor(page) {
    this.page = page;
    this.contrast = page.locator('[data-contrast]');
    this.failures = page.locator('[data-contrast]:not([data-pass=true])');
    this.swatches = page.locator('.ds-themes .ds-swatch:first-child .ds-swatch__chip');
    this.theme = page.locator('.ds-theme-toggle');
    this.dialogTrigger = page.locator('#overview [data-dialog]');
    this.dialogButton = page.locator('#overview dialog button');
    this.menuTrigger = page.locator('#overview [aria-haspopup]');
    this.menuItem = page.locator('#overview [role=menuitem]');
    this.tab = page.locator('#overview [role=tab]');
    this.panel = page.locator('#overview [role=tabpanel]:visible');
  }

  open(file) { return this.page.goto(new URL('../../docs/design-system/' + file + '.html', import.meta.url).href); }
}
