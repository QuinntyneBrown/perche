import { test, expect } from '@playwright/test';
import { cp, mkdir, writeFile, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { createServer } from '../tools/issues-viewer/server.mjs';

test('browse numbered issues, progress and dependencies', async ({ page }, testInfo) => {
  const root = testInfo.outputPath('viewer');
  const dir = root + '/docs/issues';
  const server = createServer(root);
  try {
    await mkdir(dir, { recursive: true });
    await cp('tools/issues-viewer', root + '/tools/issues-viewer', { recursive: true });
    for (const file of ['README.md', 'TEMPLATE.md']) {
      await cp('docs/issues/' + file, dir + '/' + file);
    }
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    await page.goto('http://127.0.0.1:' + server.address().port);
    await expect(page.locator('#issue-list')).toHaveText('No issues yet.');

    await writeFile(dir + '/001-plan.md', '# 001 — Plan\n**Status:** Open · **Type:** Epic\n- [ ] Track');
    await writeFile(dir + '/002-base.md', '# 002 — Base\n**Status:** Completed · **Type:** Slice\n- [x] Ready');
    await writeFile(dir + '/003-review.md', '# 003 — Review\n**Status:** Open · **Type:** Slice\n\n## Dependencies\n\n[Base](002-base.md)\n\n- [x] Start\n- [ ] Finish');
    await page.reload();
    await expect(page.locator('.issue-row')).toHaveCount(3);
    await expect(page.locator('#stats')).toContainText('1 / 2 (50%)');
    await expect(page.locator('#stats')).toContainText('2 / 3');
    const review = page.locator('[data-file="003-review.md"]');
    await expect(review).toContainText('In progress');
    await review.click();
    const detail = page.locator('#viewer');
    await expect(detail).toContainText('Dependencies');
    await detail.getByRole('link', { name: 'Base' }).click();
    await expect(detail).toContainText('Completed');
    await expect(detail).toContainText('Ready');
    await page.locator('[data-filter="completed"]').click();
    await expect(page.locator('.issue-row')).toHaveCount(1);
    await expect(page.locator('.issue-row')).toContainText('Base');
  } finally {
    await page.close();
    server.close();
    server.closeAllConnections();
    await rm(root, { recursive: true, force: true });
  }
});
