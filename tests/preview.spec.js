// Acceptance Test
// Traces to: L2-026
// Description: Check the preview as fetched by a link unfurler.
import { test, expect } from './fixtures.js';
import { PreviewPage } from './pages/preview.js';

// AC: 026.4
test('L2-026: a centered square preserves the whole preview illustration and logo', async ({ page }) => {
  const { width, height, left, right } = await new PreviewPage(page).artworkBounds();
  expect(right - left).toBeGreaterThan(400);
  expect(left).toBeGreaterThanOrEqual((width - height) / 2);
  expect(right).toBeLessThan((width + height) / 2);
});
