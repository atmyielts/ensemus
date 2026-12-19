import { Card } from '@/components/ui/card';
import { listMcpTools } from '@ensemus/application/knowledge/mcp';
import { ClientWords } from '@/components/client-words';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { KnowledgeForm } from '@/components/knowledge-form';
import { BackLink, Empty, PageHead, StatusBadge } from '@/components/ui';
import { reviewKnowledgeMcpAction } from '@/server/knowledge-actions';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';
import { knowledgeOrNotFound as orNotFound } from '@/server/knowledge-page';
export const generateMetadata = titled('Review connection tools');
export default async function ToolsPage({
  params,
}: {
  params: Promise<{ organizationId: string; connectionId: string }>;
}) {
  const t = await getText();
  const p = await params,
    { context, database } = await requireTenant(p.organizationId),
    tools = await orNotFound(listMcpTools(database, context, p));
  return (
    <OneActionAtATime>
      <BackLink href={`/o/${p.organizationId}/connections`}>{t('Back to connections')}</BackLink>
      <PageHead
        title={t('Review connection tools')}
        description={t(
          'Each tool this connection offers waits for your review before an assistant can use it. Its own description comes from the other system and is not trusted, so you decide what it may do and which information it may see.',
        )}
      />
      <div className="stack">
        {!tools.length ? (
          <Empty title={t('No tools found yet')}>
            {t(
              'Ensemus asks this system for its tools every 15 minutes, and they appear here for review. Come back in a little while.',
            )}
          </Empty>
        ) : (
          tools.map((tool) => (
            <Card asChild>
              <section className="card stack" key={tool.id}>
                <div className="spread">
                  <h2>{tool.toolName}</h2>
                  <StatusBadge status={tool.status} t={t} />
                </div>
                {tool.status !== 'removed' && (
                  <ClientWords t={t} areas={['knowledge']}>
                    <KnowledgeForm
                      action={reviewKnowledgeMcpAction}
                      hidden={{ ...p, toolId: tool.id, version: String(tool.version) }}
                      submit={t('Save tool review')}
                      fields={[
                        {
                          name: 'decision',
                          kind: 'select',
                          label: t('Decision'),
                          required: true,
                          options: [
                            { value: '', label: t('Choose a decision') },
                            { value: 'approve', label: t('Approve with my limits') },
                            { value: 'reject', label: t('Reject this tool') },
                          ],
                        },
                        {
                          name: 'sideEffectLevel',
                          kind: 'select',
                          label: t('What may this tool do?'),
                          options: [
                            { value: '', label: t('Choose when approving') },
                            { value: 'read_only', label: t('Read information only') },
                            {
                              value: 'external_write',
                              label: t(
                                'Change an external system (separate action approval required)',
                              ),
                            },
                          ],
                        },
                        {
                          name: 'allowedClasses',
                          kind: 'select',
                          label: t('Allowed data sensitivity'),
                          options: [
                            { value: '', label: t('Choose when approving') },
                            { value: 'public', label: t('Public only (no assistant can use it)') },
                            { value: 'internal', label: t('Up to internal') },
                            { value: 'confidential', label: t('Up to confidential') },
                          ],
                          help: t(
                            'The most sensitive information an assistant may have seen when it uses this tool. What an assistant writes counts as internal at least. Restricted information never goes through this connection.',
                          ),
                        },
                      ]}
                    />
                  </ClientWords>
                )}
                <details>
                  <summary>{t('Technical details')}</summary>
                  <pre>{JSON.stringify(tool.definition, null, 2)}</pre>
                  <p className="technical-reference gap-above-small">{tool.definitionSha256}</p>
                </details>
              </section>
            </Card>
          ))
        )}
      </div>
    </OneActionAtATime>
  );
}
