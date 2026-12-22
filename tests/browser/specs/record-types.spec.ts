import { randomUUID } from 'node:crypto';
import { expect, test } from '../support/fixtures';
import { axeFindings } from '../support/look';

/** A type of the world's organization, made by Alice through the API. */
async function makeType(page: import('@playwright/test').Page, organization: string, name: string) {
  const response = await page.request.post(`/api/v1/organizations/${organization}/object-types`, {
    headers: { origin: new URL(page.url()).origin, 'idempotency-key': randomUUID() },
    data: {
      slug: `kind_${randomUUID().replaceAll('-', '')}`,
      display_name: name,
      classification: 'internal',
      fields: [{ key: 'price', label: 'Price', kind: 'number', required: true, indexed: true }],
      relations: [],
    },
  });
  expect(response.status()).toBe(201);
  return (await response.json()).id as string;
}

const csv = (text: string) => ({
  name: 'parts.csv',
  mimeType: 'text/csv',
  buffer: Buffer.from(text, 'utf8'),
});

for (const javaScriptEnabled of [true, false])
  test(`imports, sorts, renames, archives and restores (${javaScriptEnabled ? 'JavaScript' : 'no JavaScript'})`, async ({
    open,
    world,
  }) => {
    const page = await open(world.alice, { javaScriptEnabled, width: 390 });
    await page.goto(`/o/${world.organization}/objects`);
    const name = `Parts ${randomUUID()}`;
    const type = await makeType(page, world.organization, name);
    const path = `/o/${world.organization}/objects/types/${type}`;
    await page.goto(path);
    await expect(page.getByRole('link', { name: 'Import CSV', exact: true })).toBeHidden();
    await page.getByLabel('More for this table', { exact: true }).click();
    await page.getByRole('link', { name: 'Import CSV', exact: true }).click();

    // One bad row holds back the whole file, and is named by its number in it.
    const file = page.getByLabel('CSV file', { exact: false });
    await file.setInputFiles(csv('Name;Price;Other\nNut;10;x\nBolt;cheap;y\nWasher;9;z\n'));
    await page.getByRole('button', { name: 'Show what it holds', exact: true }).click();
    await expect(page.getByText('3 rows found. Nothing is imported yet.')).toBeVisible();
    await expect(page.getByLabel(/^Price \(required\)/)).toHaveValue('1');
    await expect(page.getByRole('cell', { name: 'cheap', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: /^Restricted\b/ })).toBeChecked();
    if (javaScriptEnabled) expect(await axeFindings(page)).toEqual([]);
    await page.getByRole('button', { name: 'Import 3 records', exact: true }).click();
    await expect(
      page.getByText('Nothing was imported. 1 row has a problem, listed below.'),
    ).toBeVisible();
    await expect(
      page.getByRole('row', { name: /^3 Price needs a number, such as 1500\.5/ }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Import the other 2 rows', exact: true }).click();
    await expect(page.getByText('2 records were imported.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Bolt', exact: true })).toHaveCount(0);

    const sorting = page.locator('details', { has: page.getByLabel(/^Sort by/) });
    await sorting.locator('summary').click();
    await page.getByLabel(/^Sort by/).selectOption('field.price');
    await sorting.getByRole('button', { name: 'Show these records', exact: true }).click();
    await expect(page.getByRole('row').nth(1)).toContainText('Washer');
    await expect(page.getByRole('row').nth(2)).toContainText('Nut');

    const renamed = `Renamed ${randomUUID()}`;
    await page.getByText('Rename this type', { exact: true }).click();
    await page.getByLabel('Type name', { exact: true }).fill(renamed);
    await page.getByRole('button', { name: 'Save name', exact: true }).click();
    await expect(page.getByRole('heading', { name: renamed, exact: true })).toBeVisible();

    await page.getByText('Archive this type', { exact: true }).click();
    await page.getByLabel(/^It takes no new records and leaves the list\./).check();
    await page.getByRole('button', { name: 'Archive', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Restore this type' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Create record', exact: true })).toHaveCount(0);
    await page.goto(`/o/${world.organization}/objects`);
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: renamed })).toBeHidden();
    await page.getByText(/^Archived types \(\d+\)$/).click();
    await main.getByRole('link', { name: renamed }).click();
    await page.getByRole('button', { name: 'Restore this type' }).click();
    await expect(page.getByRole('link', { name: 'Create record', exact: true })).toBeVisible();
  });

test('says why a file cannot be imported, and keeps nothing', async ({ open, world }) => {
  const page = await open(world.alice);
  await page.goto(`/o/${world.organization}/objects`);
  const type = await makeType(page, world.organization, `Refused ${randomUUID()}`);
  await page.goto(`/o/${world.organization}/objects/types/${type}/import`);
  const file = page.getByLabel('CSV file', { exact: false });
  const read = page.getByRole('button', { name: 'Show what it holds', exact: true });
  await file.setInputFiles({
    name: 'book.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04, 0xff, 0xfe]),
  });
  await read.click();
  await expect(page.getByText('That file cannot be read.', { exact: false })).toBeVisible();
  await file.setInputFiles(csv('Name,Price\n'));
  await read.click();
  await expect(page.getByText('There are no rows under the column names.')).toBeVisible();
});

for (const javaScriptEnabled of [true, false])
  test(`makes a rule that waits until it is turned on (${javaScriptEnabled ? 'JavaScript' : 'no JavaScript'})`, async ({
    open,
    world,
  }) => {
    const page = await open(world.alice, { javaScriptEnabled, width: 390 });
    await page.goto(`/o/${world.organization}/automation/rules`);
    const name = `Late work ${randomUUID()}`.slice(0, 80);
    const form = page.locator('form', { has: page.getByRole('heading', { name: 'Ask me first' }) });
    await form.getByLabel('Name', { exact: true }).fill(name);
    await form
      .getByLabel(/^What it does/)
      .first()
      .selectOption('alert');
    await expect(form.getByRole('radio', { name: /^Yes, ask me first/ })).toBeChecked();
    if (javaScriptEnabled) expect(await axeFindings(page)).toEqual([]);
    await form.getByRole('button', { name: 'Save rule', exact: true }).click();
    await expect(page.getByText('Saved, and paused.', { exact: false })).toBeVisible();
    const saved = page.locator('.form-section', {
      has: page.getByRole('heading', { name, exact: true }),
    });
    await expect(saved).toContainText('Paused until someone turns it on.');
    await saved.getByRole('button', { name: 'Turn on', exact: true }).click();
    await expect(saved.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    // The next test run starts without it.
    await saved.getByText('Remove', { exact: true }).click();
    await saved.getByRole('checkbox').check();
    await saved.getByRole('button', { name: 'Remove it', exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
  });
