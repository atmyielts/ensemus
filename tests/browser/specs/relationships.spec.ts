// A client, project, person and team each have a page, and every form on them works without JavaScript.
import { randomUUID } from 'node:crypto';
import { createOrganization, join, signUp, submit } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings, sidewaysOverflow } from '../support/look';

const off = { javaScriptEnabled: false } as const;

test('a client is renamed, kept to fewer people only after they are named, and archived', async ({
  open,
}) => {
  // Its own organization, because archiving and renaming would change what other tests look at.
  const owner = await signUp('Generated owner');
  const organization = await createOrganization(owner, 'Generated relationship company');
  await join(owner, organization, 'Generated colleague');
  const list = `/o/${organization}/clients`;
  const name = `Generated client ${randomUUID()}`;
  await submit(list, owner.jar, /name="displayName"/, { displayName: name });
  const page = await open(owner, { ...off, width: 320, colorScheme: 'dark' });
  await page.goto(list);
  await page.getByRole('link', { name, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  expect(await sidewaysOverflow(page)).toBe(0);
  expect(await axeFindings(page)).toEqual([]);

  await page.getByText('Rename', { exact: true }).click();
  // Spaces alone pass the browser, so this is the server's refusal, with the field still filled.
  await page.getByLabel('Client name').fill('   ');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByText('Please check the details and try again.')).toBeVisible();
  await page.goto(page.url());
  await page.getByText('Rename', { exact: true }).click();
  const renamed = `Renamed ${randomUUID()}`;
  await page.getByLabel('Client name').fill(renamed);
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByRole('heading', { level: 1, name: renamed })).toBeVisible();

  await page.getByText('Change who can see it', { exact: true }).click();
  await page.getByLabel('Who can see this client').selectOption('restricted');
  await page.getByRole('button', { name: 'See who this affects' }).first().click();
  await expect(page.getByText('Will no longer see this client and its projects:')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Generated colleague' })).toBeVisible();
  // Nothing has happened yet.
  await expect(page.getByText('Everyone in this workspace can see it')).toBeVisible();
  await page.getByLabel('I have checked who this affects').check();
  await page.getByRole('button', { name: 'Change who can see it' }).click();
  await expect(page.getByText('Only its owner and the people they name can see it')).toBeVisible();

  await page.getByText('Archive', { exact: true }).click();
  await page.getByRole('button', { name: 'Archive this client' }).click();
  await expect(page.getByText('This client was archived on')).toBeVisible();
  await page.goto(list);
  await expect(page.getByRole('link', { name: renamed })).toHaveCount(0);
  await page.getByRole('link', { name: 'See archived' }).click();
  await page.getByRole('link', { name: renamed }).click();
  await page.getByText('Bring it back', { exact: true }).click();
  await page.getByRole('button', { name: 'Bring this client back' }).click();
  await expect(page.getByText('This client was archived on')).toHaveCount(0);
});

test('a client someone cannot see looks exactly like one that does not exist', async ({
  open,
  world,
}) => {
  const list = `/o/${world.organization}/clients`;
  const name = `Generated hidden client ${randomUUID()}`;
  await submit(list, world.alice.jar, /name="displayName"/, {
    displayName: name,
    classification: 'restricted',
  });
  const owner = await open(world.alice, off);
  await owner.goto(list);
  await owner.getByRole('link', { name, exact: true }).click();
  const hidden = new URL(owner.url()).pathname;
  const other = await open(world.bob, off);
  const shown = async (path: string) => {
    const response = await other.goto(path);
    return { status: response?.status(), text: await other.locator('main').innerText() };
  };
  const refused = await shown(hidden);
  expect(refused.status).toBe(404);
  expect(refused.text).not.toContain(name);
  expect(refused).toEqual(await shown(`${list}/${randomUUID()}`));
});

test('a manager is chosen on someone’s page, and a loop is refused in plain words', async ({
  open,
  world,
}) => {
  const people = `/o/${world.organization}/people`;
  const page = await open(world.alice, off);
  await page.goto(`${people}/${world.membership.carol}`);
  await page.getByLabel('Reports to').selectOption(world.membership.bob);
  await page.getByRole('button', { name: 'Save manager' }).click();
  await expect(page.locator('dt:text-is("Reports to") + dd')).toContainText('Bob Okafor');
  await page.goto(`${people}/${world.membership.bob}`);
  await expect(page.locator('dt:text-is("Manages") + dd')).toContainText('Carol Reyes');
  await page.getByLabel('Reports to').selectOption(world.membership.carol);
  await page.getByRole('button', { name: 'Save manager' }).click();
  await expect(page.getByText('Someone cannot report to themselves')).toBeVisible();
  // Left as it was found.
  await page.goto(`${people}/${world.membership.carol}`);
  await page.getByLabel('Reports to').selectOption('');
  await page.getByRole('button', { name: 'Save manager' }).click();
  await expect(page.locator('dt:text-is("Reports to") + dd')).toContainText('No manager set');
});

test('a team is renamed and deleted, after saying what that does', async ({ open, world }) => {
  const people = `/o/${world.organization}/people`;
  const name = `Generated team ${randomUUID()}`;
  await submit(people, world.alice.jar, /Create team/, { name });
  const page = await open(world.alice, off);
  await page.goto(`${people}?show=teams`);
  await page.getByRole('link', { name, exact: true }).click();
  await expect(page.getByText('Nobody is on it.')).toBeVisible();
  await page.getByText('Rename', { exact: true }).click();
  await page.getByLabel('Team name').fill(`${name} renamed`);
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.getByRole('heading', { level: 1, name: `${name} renamed` })).toBeVisible();
  expect(await axeFindings(page)).toEqual([]);
  await page.locator('summary').filter({ hasText: 'Delete' }).click();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Delete team' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'People and teams' })).toBeVisible();
  await expect(page.getByText(`${name} renamed`)).toHaveCount(0);
});
