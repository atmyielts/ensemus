// A person's own assistant (ADR-079), as far as the pages go without a model: what is said before a company has
// chosen one, a name that is that person's alone, and settings and conversations that a member cannot open.
import { randomUUID } from 'node:crypto';
import { createOrganization, join, signUp, type Person } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings, sidewaysOverflow, switchTheme, THEMES } from '../support/look';

let owner: Person;
let member: Person;
let organization: string;
test.beforeAll(async () => {
  owner = await signUp('Olga Owner');
  organization = await createOrganization(owner, `Assistants ${randomUUID()}`);
  member = await join(owner, organization, 'Mira Member');
});

test('says nobody has chosen one, and keeps a name to the person who gave it', async ({ open }) => {
  const page = await open(member, { javaScriptEnabled: false, width: 375 });
  const mine = `/o/${organization}/assistant`;
  await page.goto(mine);
  const main = page.getByRole('main');
  await expect(main).toContainText('Your company has not set up personal assistants yet.');
  await main.getByText('Make it yours').click();
  await main.getByLabel('What you call it').fill('Dilnoza');
  await main.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dilnoza' })).toBeVisible();
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

  const other = await open(owner);
  await other.goto(mine);
  await expect(other.getByRole('heading', { level: 1, name: 'My assistant' })).toBeVisible();
});

test('only owners and admins reach the settings and other people’s conversations', async ({
  open,
}) => {
  const page = await open(member);
  await page.goto(`/o/${organization}/settings/assistant`);
  await expect(page.getByRole('main')).toContainText('Only owners and admins can change this.');
  await expect(page.getByLabel('Allow voice')).toHaveCount(0);
  await page.goto(`/o/${organization}/settings/conversations`);
  await expect(page.getByRole('main').getByRole('table')).toHaveCount(0);

  const admin = await open(owner);
  await admin.goto(`/o/${organization}/settings/assistant`);
  await expect(admin.getByLabel('Allow voice')).not.toBeChecked();
  for (const theme of THEMES) {
    await switchTheme(admin, theme);
    expect(await axeFindings(admin)).toEqual([]);
  }
});
