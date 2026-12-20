import { randomUUID } from 'node:crypto';
import { createOrganization, signUp } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';

for (const javaScriptEnabled of [true, false])
  test(`a person changes their own name with scripts ${javaScriptEnabled ? 'on' : 'off'}`, async ({
    open,
  }) => {
    const person = await signUp('Generated first name');
    const organization = await createOrganization(person, `Names ${randomUUID()}`);
    const page = await open(person, { javaScriptEnabled, width: javaScriptEnabled ? 1280 : 320 });
    await page.goto(`/o/${organization}/security`);
    await page.getByRole('link', { name: 'Change your name', exact: true }).click();
    const name = page.getByLabel('Name', { exact: true });
    await expect(name).toHaveValue('Generated first name');
    await name.fill('...');
    await page.getByRole('button', { name: 'Save name', exact: true }).click();
    await expect(page.locator('#name-error')).toContainText('at least one letter');
    await expect(name).toHaveValue('...');
    await name.fill('Generated second name');
    await page.getByRole('button', { name: 'Save name', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Your name is saved.' })).toBeVisible();
    await page.goto(`/o/${organization}/people`);
    await expect(page.getByRole('main').getByText('Generated second name').first()).toBeVisible();
  });
