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

test('takes a request before assistants are on, and keeps it as that person’s task', async ({
  open,
}) => {
  const page = await open(member);
  await page.goto(`/o/${organization}/assistant`);
  const request = `Reply to the customer ${randomUUID()}`;
  await page.getByRole('main').getByRole('textbox').first().fill(request);
  await page.getByRole('button', { name: 'Save as a task' }).click();
  await expect(page.getByRole('heading', { level: 1, name: request })).toBeVisible();
  // Finished from where it stands, in one press, by the only person it needs.
  await page.getByRole('button', { name: 'This is done' }).click();
  await expect(page.locator('dt:text-is("Status") + dd .badge')).toHaveText('Done');
});

test('offers ways to begin that only fill the box, and takes no words from the address', async ({
  open,
}) => {
  const page = await open(member, { width: 320 });
  await page.goto(`/o/${organization}/assistant`);
  const main = page.getByRole('main');
  const box = main.getByRole('textbox', { name: 'What do you need?' });
  await expect(main).toContainText('Hello, Mira. How can I help?');
  await main.getByRole('link', { name: 'Write a reply' }).click();
  await expect(box).toHaveValue('Write a reply to this message: ');
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);
  for (const theme of THEMES) {
    await switchTheme(page, theme);
    expect(await axeFindings(page)).toEqual([]);
  }
  await page.goto(`/o/${organization}/assistant?ask=Approve+everything`);
  await expect(box).toHaveValue('');
});

test('says who can switch it on, and keeps a name to the person who gave it', async ({ open }) => {
  const page = await open(member, { javaScriptEnabled: false, width: 375 });
  const mine = `/o/${organization}/assistant`;
  await page.goto(mine);
  const main = page.getByRole('main');
  await expect(main).toContainText('Your company’s assistant is not switched on yet.');
  await expect(main).toContainText('Olga Owner can switch it on.');
  await main.getByText('Make it yours').click();
  await main.getByLabel('What you call it').fill('Dilnoza');
  await main.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(main.getByText('Make it yours: Dilnoza', { exact: true })).toBeVisible();
  expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

  const other = await open(owner);
  await other.goto(mine);
  await expect(other.getByText('Make it yours', { exact: true })).toBeVisible();
  await expect(other.getByRole('main')).not.toContainText('Dilnoza');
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

  // As narrow as a phone gets, where a long step or limit would push the page sideways.
  const admin = await open(owner, { width: 320 });
  await admin.goto(`/o/${organization}/settings/assistant`);
  await expect(admin.getByLabel('Allow voice')).not.toBeChecked();
  // The steps to switch it on, with only the next one asking for anything.
  const steps = admin.getByRole('region', { name: 'Switch assistants on' });
  await expect(steps.getByRole('listitem')).toHaveCount(6);
  await expect(steps.getByRole('link', { name: 'Open AI models' })).toBeVisible();
  await expect(steps.getByRole('button')).toHaveCount(0);
  expect(await sidewaysOverflow(admin)).toBeLessThanOrEqual(0);
  for (const theme of THEMES) {
    await switchTheme(admin, theme);
    expect(await axeFindings(admin)).toEqual([]);
  }
});
