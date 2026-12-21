import Link from 'next/link';
import { cursorFrom } from '@/components/assistants/present';
import { readAssistantsPage } from '@/components/assistants/read';
import { AssistantsUnavailable, RunList } from '@/components/assistants/run-views';
import { RefreshOnNews } from '@/components/live-workspace';
import { ActionLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { PageCards } from '@/components/page-cards';
import { pagesBeside } from '@/lib/workspace-map';
import { webProductPorts } from '@/server/product-ports';
import { getText, titled } from '@/server/language';
import { hiddenAreas } from '@/server/skill-runtime';
import { requireTenant } from '@/server/tenant';
import { can } from '@ensemus/domain/policy';

export const generateMetadata = titled('Assistant work');

// Only runs that really exist are listed. A person's own assistant has its own page (ADR-079). There is no "team assistants" heading, because
// nothing behind them exists yet (UX-19).
export default async function AssistantsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ after?: string | string[]; error?: string | string[] }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { after: rawAfter, error: rawError } = await searchParams;
  const { context } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const after = cursorFrom(rawAfter);
  const error = typeof rawError === 'string' ? rawError : undefined;

  const state = await readAssistantsPage(context, webProductPorts(), after ? { after } : {}, t);

  // What is still going comes first, because it can be stopped here. What assistants can do is next.
  const cards = (
    <PageCards
      id="assistant-parts"
      title={t('Assistants and their skills')}
      pages={pagesBeside(t, { base, role: context.role, hidden: hiddenAreas() }, 'assistants')}
    />
  );

  return (
    <>
      <PageHead
        title={t('Assistant work')}
        description={t(
          'An assistant can read your work and write drafts for you. Anything that would send, share or change something outside Ensemus waits for a person to approve it, and you can ask an assistant to stop while it works.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      <RefreshOnNews />
      {state.kind === 'unavailable' ? (
        <div className="stack">
          <AssistantsUnavailable t={t} subject="list" workHref={`${base}/work`} />
          {cards}
        </div>
      ) : (
        <>
          <ErrorNotice code={state.brokenLink ? 'INVALID_INPUT' : undefined} t={t} />
          {state.running.length === 0 && state.finished.length === 0 && cards}
          {state.running.length === 0 && state.finished.length === 0 ? (
            after && !state.brokenLink ? (
              <Empty
                title={t('That is everything')}
                action={
                  <ActionLink href={`${base}/assistants`} variant="secondary">
                    {t('Back to the start')}
                  </ActionLink>
                }
              >
                {t('There is nothing more to show.')}
              </Empty>
            ) : (
              <Empty
                title={t('No assistant work yet')}
                action={
                  <ActionLink href={`${base}/assistant`}>{t('Ask your assistant')}</ActionLink>
                }
              >
                {t(
                  'You have not handed anything to an assistant yet. Ask yours, or start one from a piece of work. You can then follow it step by step here, and stop it if you need to.',
                )}
              </Empty>
            )
          ) : (
            <div className="stack">
              {state.running.length > 0 && (
                <RunList
                  t={t}
                  base={base}
                  id="running-heading"
                  label={t('Not finished yet')}
                  runs={state.running}
                />
              )}
              {cards}
              {state.finished.length > 0 && (
                <RunList
                  t={t}
                  base={base}
                  id="finished-heading"
                  label={t('Finished')}
                  runs={state.finished}
                />
              )}
            </div>
          )}
          {(state.next || (after && !state.brokenLink)) && (
            <p className="row link-line gap-above">
              {after && !state.brokenLink && (
                <Link href={`${base}/assistants`}>{t('Back to the start')}</Link>
              )}
              {state.next && (
                <Link href={`${base}/assistants?after=${encodeURIComponent(state.next)}`}>
                  {t('Show more')}
                </Link>
              )}
            </p>
          )}
        </>
      )}
      {can(context.role, 'agent.publish') && (
        <p className="gap-above">
          <Link href={`${base}/assistants/value`}>{t('What assistants did this month')}</Link>
        </p>
      )}
    </>
  );
}
