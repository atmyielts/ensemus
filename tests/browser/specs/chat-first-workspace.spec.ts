// The chat-first workspace (ADR-083), walked through: a table made from a ready-made one, changed in its cells and
// put back; tasks split by who asked; a question that goes to a colleague and comes back answered; and search that
// goes straight to a page.
import { randomUUID } from 'node:crypto';
import { createOrganization, join, signUp, type Person } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings, sidewaysOverflow } from '../support/look';

let owner: Person;
let member: Person;
let organization: string;
test.beforeAll(async () => {
  owner = await signUp('Olga Owner');
  organization = await createOrganization(owner, `Tables ${randomUUID()}`);
  member = await join(owner, organization, 'Mira Member');
});

test('makes a ready-made table, changes a cell, puts it back, and narrows the rows', async ({
  open,
}) => {
  const page = await open(owner);
  await page.goto(`/o/${organization}/objects`);
  await page.getByRole('button', { name: 'Make this table: Orders', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Orders', exact: true })).toBeVisible();
  for (const name of ['A-114', 'A-115']) {
    await page.getByLabel('Add a row', { exact: true }).fill(name);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('row').getByRole('link', { name, exact: true })).toBeVisible();
  }
  const amount = (shown: string) =>
    page.getByRole('button', { name: `Change Amount of A-114: ${shown}`, exact: true });
  await amount('–').click();
  const cell = page.getByRole('textbox', { name: 'A-114, Amount', exact: true });

  // What the column cannot hold is refused in words, and the cell can be left without a keyboard.
  await cell.fill('a lot');
  await cell.press('Enter');
  await expect(cell).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(amount('–')).toBeVisible();

  await amount('–').click();
  await cell.fill('1250');
  await cell.press('Enter');
  await expect(amount('1,250')).toBeVisible();
  expect(await axeFindings(page)).toEqual([]);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(amount('–')).toBeVisible();

  await page.locator('summary').filter({ hasText: 'Filter' }).click();
  await page.getByLabel('Column, line 1', { exact: true }).selectOption({ label: 'Record' });
  await page.getByLabel('Question, line 1', { exact: true }).selectOption('has');
  await page.getByLabel('Value, line 1', { exact: true }).fill('115');
  await page
    .getByRole('group', { name: 'Show only records where', exact: true })
    .getByRole('button', { name: 'Show these records', exact: true })
    .click();
  await expect(page.getByRole('link', { name: 'A-115', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'A-114', exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
});

test('sends a question to a colleague, and brings the answer back', async ({ open }) => {
  const question = `What is our notice period ${randomUUID()}?`;
  const asking = await open(owner);
  await asking.goto(`/o/${organization}/knowledge/ask`);
  const form = asking.locator('section', {
    has: asking.getByRole('heading', { name: 'Ask a colleague', exact: true }),
  });
  await form.getByLabel('Your question', { exact: true }).fill(question);
  await form
    .getByRole('combobox', { name: 'Who may know', exact: true })
    .selectOption({ label: 'Mira Member' });
  await form.getByRole('button', { name: 'Send the question', exact: true }).click();
  await expect(asking.getByRole('heading', { level: 1 })).toContainText('What is our notice');

  const answering = await open(member, { width: 320 });
  await answering.goto(`/o/${organization}/work?view=mine`);
  await expect(
    answering
      .getByRole('navigation', { name: 'Work', exact: true })
      .getByRole('link', { name: 'For me', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await answering
    .getByRole('main')
    .getByRole('link', { name: /^What is our notice/ })
    .click();
  await answering.getByRole('main').getByRole('textbox').last().fill('Thirty days.');
  await answering
    .getByRole('button', { name: /comment/i })
    .first()
    .click();
  await expect(answering.getByRole('main')).toContainText('Thirty days.');

  await asking.goto(`/o/${organization}/inbox`);
  await expect(asking.getByRole('main')).toContainText('Someone commented on work you gave them');
  await asking.goto(`/o/${organization}/work`);
  await expect(asking.getByRole('main')).not.toContainText('What is our notice');
  await asking.getByRole('link', { name: 'From me', exact: true }).click();
  const given = asking.getByRole('main').getByRole('listitem').filter({ hasText: question });
  await expect(given).toContainText('Mira Member');
  expect(await axeFindings(asking)).toEqual([]);
});

test('goes straight to a page from search', async ({ open }) => {
  const page = await open(owner);
  await page.goto(`/o/${organization}`);
  await page.getByRole('button', { name: 'Switch to dark theme' }).waitFor();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search the company' });
  await dialog.getByRole('searchbox', { name: 'Search' }).fill('tabl');
  await dialog
    .getByRole('navigation', { name: 'Go straight to', exact: true })
    .getByRole('link', { name: /^Tables/ })
    .click();
  await expect(page).toHaveURL(new RegExp(`/o/${organization}/objects$`));
  await expect(dialog).toHaveCount(0);
});
