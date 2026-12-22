import { randomUUID } from 'node:crypto';
import { resolveTenantContext } from '@ensemus/database';
import { seedSearchableSource } from '../../helpers/knowledge';
import { axeFindings, sidewaysOverflow } from '../support/look';
import { expect, test } from '../support/fixtures';
import { openTieredAppDatabase } from '../../helpers/tiered-database';

for (const javaScriptEnabled of [true, false])
  test(`shared navigation reaches knowledge, company search and onboarding (${javaScriptEnabled ? 'JavaScript' : 'no JavaScript'})`, async ({
    open,
    world,
  }) => {
    const page = await open(world.alice, { width: 320, javaScriptEnabled });
    const base = `/o/${world.organization}`;
    await page.goto(base);
    const menu = page.locator('details.mobile-navigation');
    await menu.locator(':scope > summary').click();
    await menu.getByRole('link', { name: 'Knowledge', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Company knowledge', exact: true }),
    ).toBeVisible();
    const sections = page.getByRole('navigation', { name: 'Knowledge', exact: true });
    expect(
      await sections.evaluate((nav) => {
        const bounds = nav.getBoundingClientRect();
        return Array.from(nav.querySelectorAll('a')).every((link) => {
          const target = link.getBoundingClientRect();
          return (
            target.left >= bounds.left &&
            target.right <= bounds.right &&
            Math.round(target.height) >= 44
          );
        });
      }),
    ).toBe(true);
    await expect(sections.getByRole('link', { name: 'Documents', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await sections.getByRole('link', { name: 'Find a passage', exact: true }).click();
    await expect(
      sections.getByRole('link', { name: 'Find a passage', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await page.getByRole('link', { name: 'Search', exact: true }).click();
    if (javaScriptEnabled) {
      const dialog = page.getByRole('dialog', { name: 'Search the company', exact: true });
      await dialog.getByRole('searchbox', { name: 'Search', exact: true }).fill('pricing');
      await dialog.getByRole('button', { name: 'Search', exact: true }).click();
      await expect(page).toHaveURL(`${base}/search?q=pricing`);
    } else {
      await expect(page).toHaveURL(`${base}/search`);
    }
    await expect(
      page.getByRole('heading', { name: 'Search the company', exact: true }),
    ).toBeVisible();
    await page.goto(`${base}/clients`);
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Client onboarding', exact: true })
      .first()
      .click();
    await expect(
      page.getByRole('heading', { name: 'Start client onboarding', exact: true }),
    ).toBeVisible();
    expect(await sidewaysOverflow(page)).toBe(0);
    expect(await axeFindings(page)).toEqual([]);
  });

test('passage search filters before rendering and supports keyboard fact proposals', async ({
  open,
  world,
}) => {
  const database = openTieredAppDatabase({ max: 1 }),
    word = `GeneratedSearch${randomUUID().replaceAll('-', '')}`,
    hidden = `HIDDEN${randomUUID().replaceAll('-', '')}`;
  try {
    const { rows } = await world.sql.query<{ id: string }>(
      'select id from identity.users where email=$1',
      [world.alice.email],
    );
    const context = await resolveTenantContext(database.db, rows[0]!.id, world.organization);
    await seedSearchableSource(database.db, context, {
      title: `Readable ${word}`,
      classification: 'restricted',
      passages: [`Generated readable passage ${word}.`],
      grants: [{ kind: 'membership', membershipId: world.membership.alice }],
    });
    await seedSearchableSource(database.db, context, {
      title: `Hidden ${hidden}`,
      classification: 'restricted',
      passages: [`Generated forbidden passage ${word} ${hidden}.`],
      grants: [{ kind: 'membership', membershipId: world.membership.bob }],
    });
    const page = await open(world.alice, { width: 375 });
    await page.goto(`/o/${world.organization}/knowledge/search`);
    await page.getByLabel('Words to look for', { exact: true }).fill(word);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Find passages', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(
      page.getByText(`Generated readable passage ${word}.`, { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText(hidden);
    expect(page.url()).not.toContain(word);
    expect(await axeFindings(page)).toEqual([]);
    expect(await sidewaysOverflow(page)).toBe(0);
    await page.getByRole('link', { name: 'Propose a fact from this passage', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Propose a fact', exact: true })).toBeVisible();
    await expect(
      page.getByText(`Generated readable passage ${word}.`, { exact: true }),
    ).toBeVisible();
  } finally {
    await database.close();
  }
});

test('company search shows accessible work with a native GET form', async ({ open, world }) => {
  const page = await open(world.alice, { javaScriptEnabled: false });
  await page.goto(`/o/${world.organization}/search`);
  await page.getByRole('searchbox', { name: 'Search', exact: true }).fill('pricing');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'Redesign the pricing page', exact: true }),
  ).toBeVisible();
});
