// AGENT-16: a person asks for an assistant's checks from the review page and reads what came of them, with and
// without JavaScript and from the keyboard. The stack's own agent worker answers, so these
// run in the pass that has one (@agent-worker). The only model any of these tests can
// turn on is the stand-in, so whatever came before, the checks end in something to put right and never in a pass.
import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';
import { BASE } from '../../helpers/forms';
import { expect, test } from '../support/fixtures';
import { axeFindings } from '../support/look';

const headers = () => ({ origin: new URL(BASE).origin, 'idempotency-key': randomUUID() });

/** A rehearsed assistant with a review open, made through the same API a page uses. */
async function openReview(page: Page, organization: string) {
  const api = `/api/v1/organizations/${organization}`;
  // The builder's own form names the people who can be responsible, with the person signed in chosen.
  await page.goto(`/o/${organization}/studio/agents/new`);
  const owner = await page.locator('[name="ownerMembershipId"]').first().inputValue();
  const draft = await page.request.post(`${api}/studio/agent-drafts`, {
    headers: headers(),
    data: {
      name: `Generated checked ${randomUUID().slice(0, 8)}`,
      answers: {
        role: 'Prepares short briefs.',
        intendedOutcome: 'A one page brief with citations.',
        boundaries: ['Only uses what it is given.'],
        knowledgeSourceIds: [],
        toolIds: ['artifact.draft.create', 'work.read'],
        triggerKind: 'manual',
        maxCostMicros: 1_000_000,
        maxTurns: 8,
        maxToolCalls: 8,
        maxTotalTokens: 50_000,
        qualityTier: 'balanced',
        timeoutSeconds: 180,
        autonomy: 'draft_for_review',
        memoryWrite: 'none',
        outputFormat: 'markdown_brief',
        dataClasses: ['internal'],
        ownerMembershipId: owner,
      },
    },
  });
  expect(draft.status(), await draft.text()).toBe(201);
  const { id } = (await draft.json()) as { id: string };
  const queued = await page.request.post(`${api}/studio/agent-drafts/${id}/simulations`, {
    headers: headers(),
    data: { scenario_key: 'standard.draft_only' },
  });
  const simulation = ((await queued.json()) as { id: string }).id;
  await expect
    .poll(
      async () =>
        (
          (await (await page.request.get(`${api}/studio/simulations/${simulation}`)).json()) as {
            status: string;
          }
        ).status,
      { timeout: 60_000 },
    )
    .toBe('passed');
  const review = await page.request.post(`${api}/studio/publish-reviews`, {
    headers: headers(),
    data: { subject_kind: 'agent_draft', subject_id: id, simulation_run_id: simulation },
  });
  expect(review.status(), await review.text()).toBe(201);
  return `/o/${organization}/studio/reviews/${((await review.json()) as { id: string }).id}`;
}

for (const javaScriptEnabled of [true, false])
  test(
    `asks for the checks and reads what to do next (${javaScriptEnabled ? 'JavaScript' : 'no JavaScript'})`,
    { tag: '@agent-worker' },
    async ({ open, world }) => {
      const page = await open(world.alice, { javaScriptEnabled, width: 390 });
      await page.goto(await openReview(page, world.organization));
      const card = page.getByRole('region', { name: 'Checks on a real model', exact: true });
      await expect(card.getByText('Not checked yet.')).toBeVisible();
      if (javaScriptEnabled) expect(await axeFindings(page)).toEqual([]);

      const run = card.getByRole('button', { name: 'Run the checks', exact: true });
      await run.focus();
      await page.keyboard.press('Enter');
      await expect(
        card.getByText(/Waiting to start|The checks are running|could not finish/),
      ).toBeVisible();
      await expect
        .poll(
          async () => {
            await page.reload();
            return card
              .getByText(
                /^(?:The checks could not finish|It did not pass|Checked with a practice model)\.$/,
              )
              .count();
          },
          { timeout: 90_000 },
        )
        .toBe(1);
      await expect(card.getByRole('button', { name: 'Run the checks again' })).toBeVisible();
      await expect(card).not.toContainText(/CHECK_|ENSEMUS_/);
      if (javaScriptEnabled) expect(await axeFindings(page)).toEqual([]);
    },
  );
