import { Card } from '@/components/ui/card';
import { listAgentRegistry } from '@ensemus/application/ai-agents';
import { can } from '@ensemus/domain/policy';
import { canProduct } from '@ensemus/domain/product-policy';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionLink, DestinationList, Empty, PageHead, formatDateTime } from '@/components/ui';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Automation Studio');

/** The path every assistant and workflow takes, in the order a builder meets it. */
const PATH = phrases([
  ['Draft', 'Describe what it should do, what it may see and the limits it keeps.'],
  ['Rehearse', 'Try it on made-up examples. Nothing real is sent or changed.'],
  ['Review', 'A colleague reads exactly what you built and approves it.'],
  ['Publish', 'Your team can use it. Later edits never change a version in use.'],
] as const);

export default async function StudioPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params;
  const { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'agent.publish') && !can(context.role, 'agent.run')) notFound();
  const versions = await listAgentRegistry(database, context);
  const base = `/o/${organizationId}`;
  const active = versions.filter((version) => version.active);
  const author = canProduct(context.role, 'studio.author');
  return (
    <>
      <PageHead
        title={t('Automation Studio')}
        description={t(
          'Build assistants and workflows that take routine work off your team. Everything starts as a draft, and nothing reaches your team until a colleague has checked it.',
        )}
        actions={
          author || can(context.role, 'agent.publish') ? (
            <>
              {author && (
                <ActionLink href={`${base}/studio/workflows/new`} variant="secondary">
                  {t('Create workflow')}
                </ActionLink>
              )}
              {can(context.role, 'agent.publish') && (
                <ActionLink href={`${base}/studio/agents/new`}>{t('Create assistant')}</ActionLink>
              )}
            </>
          ) : undefined
        }
      />
      <Card asChild>
        <section className="card" aria-labelledby="studio-path">
          <h2 id="studio-path">{t('From idea to everyday use')}</h2>
          <ol className="studio-path">
            {PATH.map(([step, text]) => (
              <li key={step}>
                <strong>{t(step)}</strong>
                <span>{t(text)}</span>
              </li>
            ))}
          </ol>
        </section>
      </Card>
      {author && (
        <section className="settings-section" aria-labelledby="studio-build">
          <div className="section-intro">
            <h2 id="studio-build">{t('Build and review')}</h2>
            <p>{t('Pick up a draft, check what is waiting for review, or start a workflow.')}</p>
          </div>
          <DestinationList
            label={t('Build and review')}
            items={[
              {
                href: `${base}/studio/agents`,
                label: t('Assistant drafts'),
                description: t('Say what an assistant helps with, what it may see and its limits.'),
                icon: 'assistants',
              },
              {
                href: `${base}/studio/workflows`,
                label: t('Workflow drafts'),
                description: t('Lay out the steps, people and checks that finish a process.'),
                icon: 'work',
              },
              {
                href: `${base}/studio/reviews`,
                label: t('Publication reviews'),
                description: t('Read what a colleague built, approve it and publish it.'),
                icon: 'approvals',
              },
              {
                href: `${base}/studio/runs`,
                label: t('Workflow runs'),
                description: t('Start a published workflow and follow each step.'),
                icon: 'arrow',
              },
            ]}
          />
        </section>
      )}
      <Card asChild>
        <section className="card settings-section" aria-labelledby="studio-assistants">
          <div className="section-heading">
            <div>
              <h2 id="studio-assistants">{t('Published assistants')}</h2>
              <p>
                {t(
                  'A published version never changes. Work already under way keeps the version it started with.',
                )}
              </p>
            </div>
            <Link href={`${base}/settings/agents`}>
              {t('Version history')} <span aria-hidden="true">→</span>
            </Link>
          </div>
          {active.length === 0 ? (
            <Empty
              title={t('No assistants published yet')}
              action={
                can(context.role, 'agent.publish') ? (
                  <ActionLink href={`${base}/studio/agents/new`} variant="secondary">
                    {t('Create your first assistant')}
                  </ActionLink>
                ) : undefined
              }
            >
              {t(
                'Start with a draft. Once it has been rehearsed and approved, it appears here for your team.',
              )}
            </Empty>
          ) : (
            <ul className="list">
              {active.map((version) => (
                <li key={version.versionId}>
                  <span>
                    <strong>{version.name}</strong>
                    <br />
                    <small>
                      {t.parts('Version {version} · Published {date}', {
                        version: version.versionNumber,
                        date: formatDateTime(version.publishedAt, t.language),
                      })}
                    </small>
                  </span>
                  <span className="badge done">{t('Published')}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="studio-next-step">
            {t.parts('To use an assistant, open a piece of {work} and start one from there.', {
              work: <Link href={`${base}/work`}>{t('work', undefined, 'menu')}</Link>,
            })}
          </p>
        </section>
      </Card>
      <section className="settings-section" aria-labelledby="studio-controls">
        <div className="section-intro">
          <h2 id="studio-controls">{t('Before assistants run')}</h2>
          <p>{t('Choose which AI models may be used and how much each run may spend.')}</p>
        </div>
        <DestinationList
          label={t('Before assistants run')}
          items={[
            ...(canProduct(context.role, 'pack.manage')
              ? [
                  {
                    href: `${base}/packs`,
                    label: t('Packs'),
                    description: t('Ready-made record types and drafts for a department.'),
                    icon: 'records' as const,
                  },
                ]
              : []),
            ...(can(context.role, 'model.manage') || can(context.role, 'model.activate')
              ? [
                  {
                    href: `${base}/settings/models`,
                    label: t('Models'),
                    description: t('Choose the AI models allowed to read company information.'),
                    icon: 'models' as const,
                  },
                ]
              : []),
            ...(can(context.role, 'usage.view')
              ? [
                  {
                    href: `${base}/settings/budgets`,
                    label: t('Budgets and usage'),
                    description: t('See what has been spent and set clear spending limits.'),
                    icon: 'usage' as const,
                  },
                ]
              : []),
          ]}
        />
      </section>
    </>
  );
}
