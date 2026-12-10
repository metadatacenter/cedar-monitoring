import { test, expect } from '@playwright/test';
import { fixture, openMonitor, settled, templateId } from './monitor-fixture.mjs';

// A diagnostic report puts each store's record of one resource side by side. When a store cannot be
// read, the report pairs null with an `unavailable` reason so an unreachable index is distinguishable
// from a resource that has never been indexed; the card must show that reason, plain null when
// absent, or the record when present.

const REASON = 'OpenSearch could not be read: Connection refused';

const OPENSEARCH = {
  'a document': fixture('resource-report-template').opensearch,
  'no document': { document: null },
  'an index that could not be read': { document: null, unavailable: REASON },
};

async function lookUp(page, report) {
  await openMonitor(page, {
    'resources/lookup': fixture('resource-id-lookup'),
    'resources/templates/:id': report,
  });
  await page.goto('/resource-info');
  await page.getByRole('textbox', { name: 'Resource id' }).fill(templateId);
  await page.getByRole('button', { name: 'LOOK UP' }).click();
  await expect(page.locator('app-json-view')).toHaveCount(5);
  await settled(page);
  const card = page.locator('app-json-view', { hasText: 'Opensearch' });
  await card.locator('mat-expansion-panel-header').click();
  return card.locator('pre');
}

for (const [state, opensearch] of Object.entries(OPENSEARCH))
  test(`the OpenSearch card for ${state}`, async ({ page }) => {
    const shown = await lookUp(page, { ...fixture('resource-report-template'), opensearch });
    if (state === 'a document') {
      await expect(shown).toContainText('"summaryText": "Biosample"');
    } else if (state === 'no document') {
      await expect(shown).toHaveText('null');
    } else {
      await expect(shown).toContainText(REASON);
    }
  });
