import { randomUUID } from 'node:crypto';
import { expect, test } from '../support/fixtures';

test.describe('company knowledge native forms', () => {
  for (const javaScriptEnabled of [true, false])
    test(`saves a classified source and reports its real processing state (${javaScriptEnabled ? 'JavaScript' : 'no JavaScript'})`, async ({
      open,
      world,
    }) => {
      const page = await open(world.alice, { javaScriptEnabled, width: 390 }),
        title = `Generated knowledge ${randomUUID()}`;
      await page.goto(`/o/${world.organization}/knowledge/new`);
      await page.getByLabel('Source name', { exact: true }).fill(title);
      await expect(
        page
          .getByRole('group', { name: 'Who can see this', exact: true })
          .getByRole('radio', { name: /^Restricted\b/ }),
      ).toBeChecked();
      await page.getByLabel('Document', { exact: true }).setInputFiles({
        name: 'source.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Generated source words for native form acceptance.'),
      });
      await page.getByRole('button', { name: 'Add source', exact: true }).click();
      await expect(page).toHaveURL(/\/knowledge\/sources\/[0-9a-f-]{36}$/);
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
      await expect(page.getByText('Not scanned', { exact: true })).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Download source file', exact: true }),
      ).toBeVisible();
      await expect(page.getByRole('main')).not.toContainText('NOT_IMPLEMENTED');
      const sourcePath = new URL(page.url()).pathname,
        other = await open(world.quiet, { javaScriptEnabled });
      await other.goto(sourcePath);
      await expect(other.getByRole('heading', { name: title, exact: true })).toHaveCount(0);
    });
  test('says no model is approved, and keeps a refused question and its sensitivity out of the URL', async ({
    open,
    world,
  }) => {
    const page = await open(world.alice),
      question = `Generated private question ${randomUUID()}`;
    await page.goto(`/o/${world.organization}/knowledge/ask`);
    await expect(
      page.getByText(/^No AI model is approved to answer questions right now/),
    ).toBeVisible();
    // The page can also send a question to a colleague, in a form of its own under this one.
    const asked = page
      .locator('form', { has: page.getByRole('button', { name: 'Ask question', exact: true }) })
      .getByLabel('Your question', { exact: true });
    await asked.fill(question);
    await expect(
      page
        .getByRole('group', { name: 'How private is your question?', exact: true })
        .getByRole('radio', { name: /^Restricted\b/ }),
    ).toBeChecked();
    await page.getByRole('button', { name: 'Ask question', exact: true }).click();
    await expect(
      page.getByText(/^No AI model is approved to answer a question this private/),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/knowledge\/ask$/);
    await expect(asked).toHaveValue(question);
    await expect(page.getByRole('radio', { name: /^Restricted\b/ })).toBeChecked();
  });
  test('preserves source form text when a wider grant is refused', async ({ open, world }) => {
    const page = await open(world.alice),
      title = `Keep source draft ${randomUUID()}`;
    await page.goto(`/o/${world.organization}/knowledge/new`);
    await page.getByLabel('Source name', { exact: true }).fill(title);
    // A normal restricted selector offers named people only. Forge a wider native form value to
    // exercise the server refusal rather than presenting that ineligible option in the product.
    await page.evaluate(() => {
      const field = document.querySelector<HTMLSelectElement>('select[name="sharing"]');
      if (!field) throw new Error('MISSING_SHARING');
      field.add(new Option('Forged organization grant', 'organization'));
      field.value = 'organization';
    });
    await page.getByLabel('Document', { exact: true }).setInputFiles({
      name: 'source.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Generated restricted source words.'),
    });
    await page.getByRole('button', { name: 'Add source', exact: true }).click();
    await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
    await expect(page.getByLabel('Source name', { exact: true })).toHaveValue(title);
    await expect(
      page
        .getByRole('group', { name: 'Who can see this', exact: true })
        .getByRole('radio', { name: /^Restricted\b/ }),
    ).toBeChecked();
  });
});
