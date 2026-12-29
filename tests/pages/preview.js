export class PreviewPage {
  constructor(page) {
    this.page = page;
    this.image = page.locator('meta[property="og:image"]');
  }

  // Read the actual published pixels. Ignore the paper background around the ink.
  async artworkBounds() {
    await this.page.goto('/');
    const url = new URL(await this.image.getAttribute('content'));
    await this.page.goto(url.pathname);
    return this.page.evaluate(async () => {
      const image = document.images[0];
      await image.decode();
      const canvas = document.createElement('canvas');
      const width = canvas.width = image.naturalWidth;
      const height = canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(0, 0, width, height);
      let left = width, right = -1;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === data[0] && data[i + 1] === data[1] && data[i + 2] === data[2]) continue;
        const x = i / 4 % width;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
      return { width, height, left, right };
    });
  }
}
