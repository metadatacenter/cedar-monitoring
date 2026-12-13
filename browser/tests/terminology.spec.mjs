import {test, expect} from '@playwright/test';
import {fixture, openMonitor} from './monitor-fixture.mjs';

test('terminology dashboard, filtering, source history and keyboard navigation are read-only', async ({page}) => {
  const methods = [];
  page.on('request', request => {
    if (request.url().includes('/terminology-report')) methods.push(request.method());
  });
  await openMonitor(page, {
    'terminology-report': fixture('terminology'),
    'terminology-report/DOID': {
      acronym: 'DOID',
      snapshots: [{versionId: 'abc', version: '1.0', current: true, ingestedAt: '2026-11-10T12:00:00Z', classes: 400, bytes: 1234}],
      events: [{kind: 'legacy', status: 'unknown', completedAt: '2026-02-01T00:00:00Z'}]
    }
  });
  await page.goto('/');
  await page.locator('.dash-card').filter({hasText: 'Terminology'}).click();
  await expect(page.getByRole('cell', {name: 'Unknown Snapshot 2026-02-01'})).toBeVisible();
  await expect(page.locator('.banner')).toHaveCount(0);
  await page.getByRole('button', {name: 'Indexed terms'}).click();
  await expect(page.locator('.source').first()).toHaveText('DOID');
  await page.getByRole('button', {name: 'Indexed terms'}).click();
  await expect(page.locator('.source').first()).toHaveText('LOCALVS');
  await page.getByLabel('Authority').selectOption('ols');
  await expect(page.locator('.source')).toHaveCount(1);
  await page.getByRole('searchbox').fill('disease');
  await expect(page.getByText('No sources match these filters.')).toBeVisible();
  await page.getByLabel('Authority').selectOption('');
  await page.getByRole('button', {name: 'DOID'}).click();
  await expect(page.getByText('Legacy snapshot', {exact: true})).toBeVisible();
  await page.getByRole('tab', {name: 'Inventory'}).press('ArrowRight');
  await expect(page.getByRole('tab', {name: 'Storage'})).toBeFocused();
  await expect(page.getByText('Unreferenced snapshots')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.getByText('Last confirmed success')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(page.getByRole('searchbox')).toHaveValue('disease');
  expect(methods).toEqual(['GET', 'GET']);
});

test('terminology distinguishes index outages, absent history and limited routing', async ({page}) => {
  const data = fixture('terminology');
  data.indexAvailable = false;
  data.sources.forEach(source => { source.terms = null; source.indexedId = null; });
  await openMonitor(page, {'terminology-report': data, 'terminology-report/LOCALVS': 503});
  await page.goto('/terminology');
  await page.getByRole('combobox', {name: 'Show'}).selectOption('partial');
  await expect(page.locator('.source')).toHaveCount(1);
  await page.getByRole('button', {name: 'LOCALVS'}).click();
  await expect(page.getByRole('alert')).toContainText('Could not load history');
  await page.getByRole('tab', {name: 'Health'}).click();
  await expect(page.getByText('Index unavailable', {exact: true}).last()).toBeVisible();
});

test('terminology paging and filtering preserve accurate counts', async ({page}) => {
  const data = fixture('terminology');
  data.sources = Array.from({length: 26}, (_, i) => ({...data.sources[0], acronym: 'T' + (100 + i)}));
  await openMonitor(page, {'terminology-report': data});
  await page.goto('/terminology');
  await page.getByRole('button', {name: 'Next'}).click();
  await expect(page.locator('.source')).toHaveText('T125');
  await page.getByRole('searchbox').fill('T101');
  await expect(page.locator('.source')).toHaveText('T101');
  await expect(page.getByRole('button', {name: 'Previous'})).toBeDisabled();
});
