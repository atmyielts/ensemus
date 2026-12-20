// A person's own Home and pages (ADR-077): arranged with the keyboard and without scripts, a note that is only
// ever text, a page shared to read, and the way back to the standard Home.
import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { createOrganization, join, signUp, type Person } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings, sidewaysOverflow, switchTheme, THEMES } from '../support/look';

let person: Person;
let colleague: Person;
let organization: string;
test.beforeAll(async () => {
  person = await signUp('Paige Own');
  organization = await createOrganization(person, `Own pages ${randomUUID()}`);
  colleague = await join(person, organization, 'Cole League');
});

const heading = (page: Page, name: string) =>
  page.getByRole('main').getByRole('heading', { name, exact: true });
const blocks = (page: Page) => page.getByRole('list', { name: 'Blocks' }).locator(':scope > li');
const press = (page: Page, name: string) =>
  page.getByRole('main').getByRole('button', { name, exact: true }).click();

test('Home is arranged without scripts, and goes back to the standard one', async ({ open }) => {
  const page = await open(person, { javaScriptEnabled: false, width: 375 });
  const home = `/o/${organization}`;
  await page.goto(home);
  await expect(heading(page, 'My work')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'My work views' })).toBeVisible();
  await expect(heading(page, 'Since you were last here')).toBeVisible();

  await page.getByRole('link', { name: 'Customize' }).click();
  await expect(blocks(page)).toContainText([
    'Ask your assistant',
    'My work',
    'Since you were last here',
    'Across the company',
  ]);
  // Nothing is stored yet, so there is nothing to go back from.
  await expect(page.getByText('Back to the standard Home')).toHaveCount(0);
  await press(page, 'Move down: My work');
  await expect(blocks(page).nth(2)).toContainText('My work');
  await press(page, 'Hide: Since you were last here');
  await expect(blocks(page).nth(1)).toContainText('Hidden');
  await page.getByLabel('New block').selectOption({ label: 'Shortcuts' });
  await press(page, 'Add');
  const shortcuts = blocks(page).last();
  await shortcuts.getByLabel('Knowledge', { exact: true }).check();
  await shortcuts.getByRole('button', { name: 'Save' }).click();
  await page.getByLabel('New block').selectOption({ label: 'Recent clients' });
  await press(page, 'Add');
  await expect(blocks(page)).toHaveCount(6);
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

  await page.getByRole('link', { name: 'Done' }).click();
  await expect(heading(page, 'Since you were last here')).toHaveCount(0);
  await expect(heading(page, 'Recent clients')).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Shortcuts' }).getByRole('link', { name: 'Knowledge' }),
  ).toHaveAttribute('href', `${home}/knowledge`);
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

  await page.goto(`${home}?customize=1`);
  await page.getByText('Back to the standard Home').click();
  await page.getByLabel('Your blocks and notes here are deleted.').check();
  await press(page, 'Yes, go back');
  await expect(heading(page, 'Since you were last here')).toBeVisible();
  await expect(heading(page, 'Recent clients')).toHaveCount(0);
});

test('a note is typed, ticked and shared to read, and is only ever text', async ({ open }) => {
  const page = await open(person, { width: 375 });
  await page.goto(`/o/${organization}/pages`);
  const title = `Plan ${randomUUID()}`;
  await page.getByLabel('New page').fill(title);
  await press(page, 'Add');
  await expect(heading(page, title)).toBeVisible();
  // An empty note is open, ready to type in.
  await page.getByLabel('Text').fill('# Launch\n[ ] Call Ana\n<b>not markup</b>');
  await press(page, 'Save');
  await expect(heading(page, 'Launch')).toBeVisible();
  await expect(page.getByRole('main').getByText('<b>not markup</b>').first()).toBeVisible();
  await expect(page.getByLabel('Text')).toBeHidden();

  // The keyboard alone ticks it, and stays on it.
  const todo = page.getByRole('checkbox', { name: 'Call Ana' });
  await expect(todo).not.toBeChecked();
  await todo.focus();
  await page.keyboard.press('Space');
  await expect(todo).toBeChecked();
  await page.reload();
  await expect(todo).toBeChecked();

  const address = new URL(page.url()).pathname;
  const reader = await open(colleague);
  expect((await reader.goto(address))?.status()).toBe(404);
  await page.getByRole('link', { name: 'Customize' }).click();
  await page.getByLabel('Who can read it').selectOption({ label: 'Everyone in the company' });
  await press(page, 'Save');
  await expect(page.getByRole('main').getByText('Shared with the company')).toBeVisible();

  await reader.goto(`/o/${organization}/pages`);
  await reader.getByRole('link', { name: new RegExp(title) }).click();
  await expect(heading(reader, 'Launch')).toBeVisible();
  await expect(reader.getByRole('main').getByText(person.name)).toBeVisible();
  await expect(reader.getByRole('checkbox')).toHaveCount(0);
  await expect(reader.getByRole('link', { name: 'Customize' })).toHaveCount(0);

  for (const theme of THEMES)
    for (const address of [page.url(), page.url().split('?')[0]!, `/o/${organization}/pages`]) {
      await page.goto(address);
      await switchTheme(page, theme);
      expect(await axeFindings(page), `${address} ${theme}`).toEqual([]);
      expect(await sidewaysOverflow(page), address).toBeLessThanOrEqual(0);
    }

  await page.goto(`${address}?customize=1`);
  await page.getByText('Delete page').click();
  await page.getByLabel('The page and its text are deleted for good.').check();
  await press(page, 'Yes, delete it');
  await expect(page.getByText('No pages yet')).toBeVisible();
});
