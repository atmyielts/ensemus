import { Card } from '@/components/ui/card';
import {
  Table,
  TableCaption,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { AppError } from '@ensemus/application';
import { listEgressLedger } from '@ensemus/application/knowledge/egress';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { ClientWords } from '@/components/client-words';
import { KnowledgeForm } from '@/components/knowledge-form';
import { KNOWLEDGE_CLASSES } from '@/components/knowledge-view';
import {
  BackLink,
  ClassificationBadge,
  Empty,
  ErrorNotice,
  formatDateTime,
  PageHead,
} from '@/components/ui';
import { sharingReason } from '@/lib/reason-words';
import { phrases } from '@/lib/text';
import { simulateKnowledgeEgressAction } from '@/server/knowledge-actions';
import { getKnowledgeReadPorts } from '@/server/knowledge-ports';
import { getText, titled } from '@/server/language';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Model data sharing');

const PURPOSE_WORDS: Record<string, string> = phrases({
  embed: 'Search indexing',
  rerank: 'Passage ranking',
  answer: 'Answer',
  agent_run: 'Assistant run',
});

export default async function EgressPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ cursor?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { context, database } = await requireTenant(organizationId);
  if (!can(context.role, 'egress.view'))
    return (
      <>
        <PageHead title={t('Model data sharing')} />
        <Empty>
          {t(
            'Your role cannot inspect model data-sharing policy. Ask an organization administrator.',
          )}
        </Empty>
      </>
    );
  const { cursor } = await searchParams,
    ports = await getKnowledgeReadPorts(database, context);
  let error: string | undefined;
  const page = await listEgressLedger(database, context, ports, {
    ...(cursor ? { after: cursor } : {}),
  }).catch((failure: unknown) => {
    if (!(failure instanceof AppError) || failure.code !== 'INVALID_INPUT') throw failure;
    error = 'INVALID_INPUT';
    return listEgressLedger(database, context, ports, {});
  });
  return (
    <>
      <BackLink href={`/o/${organizationId}/settings`}>{t('Back to administration')}</BackLink>
      <PageHead
        title={t('Model data sharing')}
        description={t(
          'Each time company information was sent to an AI model, or held back, and why. You can also check a proposed AI model arrangement without sending anything.',
        )}
      />
      <ErrorNotice code={error} t={t} />
      {ports.coverage !== 'complete' && (
        <p className="notice">
          {t(
            'This record covers knowledge (search and answers) only for now. Assistant runs are not included yet, so a comparison cannot confirm what would be sent for them.',
          )}
        </p>
      )}
      <Card asChild>
        <section className="card stack" aria-labelledby="decisions-heading">
          <div className="spread">
            <h2 id="decisions-heading">{t('Recorded decisions')}</h2>
            <a
              className="button secondary"
              href={
                '/api/v1/organizations/' +
                organizationId +
                '/egress-ledger' +
                (cursor ? '?cursor=' + encodeURIComponent(cursor) : '')
              }
              download="model-sharing-decisions.json"
            >
              {t('Download these decisions')}
            </a>
          </div>
          {!page.items.length ? (
            <Empty title={t('Nothing recorded yet')}>
              {t(
                'When company information is sent to an AI model, or held back, the decision is recorded here.',
              )}
            </Empty>
          ) : (
            <div className="table-wrap">
              <Table>
                <TableCaption className="visually-hidden">
                  {t('Model transmission decisions')}
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">{t('When')}</TableHead>
                    <TableHead scope="col">{t('Purpose')}</TableHead>
                    <TableHead scope="col">{t('Who can see it')}</TableHead>
                    <TableHead scope="col">{t('Sent to')}</TableHead>
                    <TableHead scope="col">{t('Decision')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {page.items.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{formatDateTime(row.occurredAt, t.language)}</TableCell>
                      <TableCell>{t(PURPOSE_WORDS[row.purpose] ?? row.purpose)}</TableCell>
                      <TableCell>
                        <ClassificationBadge value={row.dataClass} t={t} />
                      </TableCell>
                      <TableCell>{row.destinationHost ?? t('No destination selected')}</TableCell>
                      <TableCell>
                        {row.decision === 'allow' ? t('Allowed') : t('Refused')}
                        <p className="muted">{t(sharingReason(row.reasonCode))}</p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {page.next && (
            <p className="link-line">
              <Link href={`?cursor=${encodeURIComponent(page.next)}`}>
                {t('Earlier decisions')}
              </Link>
            </p>
          )}
        </section>
      </Card>
      <details className="card gap-above-large">
        <summary>{t('Compare a proposed provider')}</summary>
        <ClientWords t={t} areas={['knowledge']}>
          <KnowledgeForm
            action={simulateKnowledgeEgressAction}
            hidden={{ organizationId }}
            submit={t('Compare proposal')}
            description={t(
              'Compare data-sharing policy for this proposal. This sends no company text and changes no settings. A compatible result still needs an approved model, budget and permitted connection before a real call can run.',
            )}
            fields={[
              {
                name: 'destination',
                kind: 'select',
                label: t('Provider arrangement'),
                required: true,
                options: [
                  { value: 'customer_private_inference', label: t('Customer private inference') },
                  { value: 'customer_byom_public_api', label: t('Customer API account') },
                  { value: 'ensemus_cloud_managed_model', label: t('Ensemus-managed provider') },
                ],
              },
              {
                name: 'destinationHost',
                label: t('Provider hostname'),
                required: true,
                maxLength: 253,
                help: t('Host only, without a URL path, token or credential.'),
              },
              {
                name: 'billingOwner',
                kind: 'select',
                label: t('Who pays the provider?'),
                required: true,
                options: [
                  { value: 'customer', label: t('Customer', undefined, 'payer') },
                  { value: 'ensemus', label: 'Ensemus' },
                ],
              },
              {
                name: 'retentionBasis',
                kind: 'select',
                label: t('Retention arrangement'),
                required: true,
                options: [
                  { value: 'unreviewed', label: t('Not reviewed') },
                  { value: 'contract_recorded', label: t('Contract recorded') },
                  { value: 'self_hosted', label: t('Self-hosted') },
                ],
              },
              { name: 'region', label: t('Region'), maxLength: 64 },
              { name: 'contractRef', label: t('Contract reference'), maxLength: 128 },
              {
                name: 'purpose',
                kind: 'select',
                label: t('Approved use to compare'),
                required: true,
                value: 'reason',
                options: [
                  { value: 'classify', label: t('Classify information') },
                  { value: 'extract', label: t('Extract information') },
                  { value: 'reason', label: t('Reason over work') },
                  { value: 'research', label: t('Research') },
                  { value: 'compose', label: t('Write content') },
                  { value: 'embed', label: t('Prepare semantic search') },
                  { value: 'rerank', label: t('Rank search results') },
                  { value: 'answer', label: t('Answer a question') },
                ],
              },
              {
                name: 'allowedClass',
                kind: 'select',
                label: t('Sensitivity to evaluate'),
                required: true,
                value: 'restricted',
                options: KNOWLEDGE_CLASSES.map(({ value, label }) => ({ value, label: t(label) })),
              },
            ]}
          />
        </ClientWords>
      </details>
    </>
  );
}
