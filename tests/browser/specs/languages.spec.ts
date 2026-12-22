// Choosing a language (ADR-075): from any page, with a keyboard, on a phone and with scripts off, and staying on the
// same page. What a translation says is held by tests/unit/app-words.test.ts; here it only has to reach the screen.
import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { textIn } from '../../../apps/web/src/lib/words';
import { createOrganization, signUp } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings, sidewaysOverflow } from '../support/look';

const uz = textIn('uz');
const ru = textIn('ru');

/** The switch, by the language it stands at. It is one control, so its name changes with the language. */
const languageSwitch = (page: Page, now: 'English' | 'Ózbekça' | 'Русский') =>
  page.locator(`summary[aria-label$="${now}"]`).filter({ visible: true });

async function choose(page: Page, from: 'English' | 'Ózbekça' | 'Русский', to: string) {
  await languageSwitch(page, from).click();
  await page.getByRole('button', { name: to, exact: true }).filter({ visible: true }).click();
}

test('a signed-in page changes language and stays the same page, and the choice is remembered', async ({
  open,
  world,
}) => {
  const page = await open(world.bob);
  const address = `/o/${world.organization}/work?status=failed`;
  await page.goto(address);
  await choose(page, 'English', 'Русский');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(
    page.getByRole('heading', { level: 1, name: ru('Work'), exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(address);
  // What people wrote stays as they wrote it.
  await expect(page.getByRole('link', { name: 'Import last year’s time sheets' })).toBeVisible();

  await page.goto(`/o/${world.organization}/approvals`);
  await expect(
    page.getByRole('heading', { level: 1, name: ru('Approvals'), exact: true }),
  ).toBeVisible();

  await choose(page, 'Русский', 'Ózbekça');
  await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
  await expect(
    page.getByRole('heading', { level: 1, name: uz('Approvals'), exact: true }),
  ).toBeVisible();

  await choose(page, 'Ózbekça', 'English');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Approvals', exact: true }),
  ).toBeVisible();
});

test('the welcome on Home is said in the language chosen, and not in the one it was added in', async ({
  open,
}) => {
  const person = await signUp('Zuhra Reader');
  const organization = await createOrganization(person, `Welcome ${randomUUID()}`);
  const page = await open(person);
  await page.goto(`/o/${organization}`);
  await page.getByRole('link', { name: 'Customize' }).click();
  await page.getByLabel('New block').selectOption({ label: 'First steps' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Blocks' })).toContainText('First steps');
  await page.getByRole('link', { name: 'Done' }).click();
  const welcome = (name: string) => page.getByRole('heading', { level: 2, name, exact: true });
  await expect(welcome('Welcome, Zuhra')).toBeVisible();
  await choose(page, 'English', 'Ózbekça');
  await expect(welcome(uz('Welcome, {name}', { name: 'Zuhra' }))).toBeVisible();
  await choose(page, 'Ózbekça', 'Русский');
  await expect(welcome(ru('Welcome, {name}', { name: 'Zuhra' }))).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: ru('Add a document') }),
  ).toBeVisible();
});

test('sign-in and sign-up change language with scripts off', async ({ open }) => {
  const page = await open(null, { javaScriptEnabled: false });
  for (const address of ['/sign-in', '/sign-up']) {
    await page.goto(address);
    await choose(page, 'English', 'Ózbekça');
    await expect(page).toHaveURL(new RegExp(`${address}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'uz');
    await expect(page.getByLabel(uz('Password'))).toBeVisible();
    await choose(page, 'Ózbekça', 'English');
    await expect(page.getByLabel('Password')).toBeVisible();
  }
});

test('the keyboard alone opens the choice, leaves it, and makes it', async ({ open }) => {
  const page = await open(null);
  await page.goto('/sign-in');
  const control = languageSwitch(page, 'English');
  const russian = page.getByRole('button', { name: 'Русский', exact: true });
  await control.focus();
  await page.keyboard.press('Enter');
  await expect(russian).toBeVisible();
  // Escape is the script's, and the page may still be starting when the panel opens without it.
  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(russian).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await expect(control).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(russian).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

for (const [name, language] of [
  ['Ózbekça', 'uz'],
  ['Русский', 'ru'],
] as const)
  test(`on a phone, pages in ${name} fit, and pass the accessibility checks`, async ({
    open,
    world,
  }) => {
    const page = await open(world.alice, { width: 375, height: 812 });
    const base = `/o/${world.organization}`;
    await page.goto(base);
    await page.locator('details.mobile-navigation > summary').click();
    await choose(page, 'English', name);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const problems: Record<string, unknown> = {};
    for (const path of [
      '',
      '/assistant',
      '/work',
      '/work?view=list',
      '/approvals',
      '/inbox',
      '/people',
      '/people?show=teams',
      '/people?show=invitations',
      '/objects',
      '/clients',
      '/knowledge',
      '/assistants',
      '/studio',
      '/settings',
      '/account',
    ]) {
      expect((await page.goto(base + path))?.status(), path).toBe(200);
      const findings = await axeFindings(page);
      if (findings.length) problems[path || 'home'] = findings;
      const overflow = await sidewaysOverflow(page);
      if (overflow > 1) problems[`${path || 'home'} overflow`] = `${overflow}px sideways`;
    }
    expect(problems).toEqual({});
  });
