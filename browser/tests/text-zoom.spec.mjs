import { test, expect } from '@playwright/test';
import { extraStates, scenarios } from './scenarios.mjs';

/**
 * Whether Monitoring keeps its text whole under Firefox's text-only zoom at 200%, which enlarges text
 * and leaves every length in pixels as it was. Two preferences make Firefox apply it itself, so
 * nothing here is emulated. No other engine has them, so the configuration runs this file in the
 * Firefox project alone.
 */
const SCALE = 2;
test.use({
  launchOptions: [
    async ({ launchOptions }, use) => use({
      ...launchOptions,
      // The scale the operating system would ask for, applied to text rather than to the page.
      firefoxUserPrefs: { 'ui.textScaleFactor': 100 * SCALE, 'browser.display.os-zoom-behavior': 2 },
    }),
    { scope: 'worker' },
  ],
});

/** A preference Firefox no longer reads would leave the text at its size and every check passing. */
async function expectTextZoom(page) {
  const size = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.fontSize = '10px';
    document.body.append(probe);
    const drawn = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    return drawn;
  });
  expect(size, '10px text as Firefox draws it').toBe(10 * SCALE);
}

for (const [state, open] of [
  ['resource-info', scenarios['resource-info']],
  ['store unavailable', extraStates['store unavailable']],
])
  test(`${state} shows the whole label above a filled Resource id`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    await expectTextZoom(page);
    const field = page.locator('.resource-id-form-field');
    const label = field.locator('.mdc-floating-label--float-above');
    await expect(label).toHaveText('Resource id');
    // The label floats over the field on a transition.
    await label.evaluate((element) => Promise.all(element.getAnimations().map(({ finished }) => finished)));
    const drawn = await field.evaluate((element) => {
      const box = (selector) => element.querySelector(selector).getBoundingClientRect();
      return {
        field: box('.mat-mdc-text-field-wrapper').top,
        label: box('.mdc-floating-label--float-above'),
        text: box('textarea').top,
      };
    });
    expect(drawn.label.top, "label's top against the field's").toBeGreaterThanOrEqual(drawn.field);
    // At 100% the label's line box already reaches half a pixel into the line beneath, clear of its letters.
    expect(drawn.label.bottom, "label's bottom against the identifier").toBeLessThanOrEqual(drawn.text + SCALE);
  });
