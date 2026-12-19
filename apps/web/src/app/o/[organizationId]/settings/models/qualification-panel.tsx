import { Card } from '@/components/ui/card';
import { knowledgeRefusalWords } from '@/lib/knowledge-refusal';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { randomUUID } from 'node:crypto';
import type { ModelQualificationView } from '@ensemus/application/knowledge/model-jobs';
import { SubmitButton } from '@/components/submit-button';
import { Empty, formatDate } from '@/components/ui';
import type { Text } from '@/lib/text';
import Link from 'next/link';
import { requestQualificationAction } from './actions';
import { ModelBoundsFields } from './model-bounds-fields';
import { limitText, PURPOSE_LABEL, qualificationState } from './workload-form';

export function QualificationPanel({
  t,
  organizationId,
  profile,
  evidence,
  nextCursor,
}: {
  t: Text;
  organizationId: string;
  profile: { id: string; version: number; allowed_purposes: string[] };
  evidence: ModelQualificationView[];
  nextCursor: string | null;
}) {
  const purposes = Object.entries(PURPOSE_LABEL).filter(([purpose]) =>
    profile.allowed_purposes.includes(purpose),
  );
  return (
    <>
      <Card asChild>
        <section className="card" aria-labelledby="qualification-heading">
          <h2 id="qualification-heading">{t('Knowledge capabilities')}</h2>
          <p className="muted">
            {t(
              'A connection test does not qualify semantic indexing, ranking or answers. Each capability needs a confirmed test for this exact profile version. Tests use fixed synthetic material and may incur the explicit cost below. Workload approval is a separate step.',
            )}
          </p>
          {evidence.length === 0 ? (
            <Empty>{t('No capability evidence yet.')}</Empty>
          ) : (
            <ul className="list">
              {evidence.map((q) => {
                const state = qualificationState(q, t);
                const refusal = knowledgeRefusalWords(q.job?.code);
                return (
                  <li key={q.id}>
                    <div className="stack">
                      <strong>
                        {t('{purpose} · profile version {version}', {
                          purpose: t(
                            PURPOSE_LABEL[q.purpose as keyof typeof PURPOSE_LABEL] ?? q.purpose,
                          ),
                          version: q.profileVersion,
                        })}
                      </strong>
                      <span className={`badge ${state.tone}`}>{state.label}</span>
                      <p>{refusal ? t(refusal) : state.detail}</p>
                      <dl className="facts">
                        <div>
                          <dt>{t('Evidence reference')}</dt>
                          <dd>{q.id}</dd>
                        </div>
                        <div>
                          <dt>{t('Protocol')}</dt>
                          <dd>{q.protocol}</dd>
                        </div>
                        {q.dimension !== null && (
                          <div>
                            <dt>{t('Vector dimensions / space version')}</dt>
                            <dd>
                              {q.dimension} / {q.vectorSpaceVersion}
                            </dd>
                          </div>
                        )}
                        {q.qualifiedAt && (
                          <div>
                            <dt>{t('Qualified')}</dt>
                            <dd>{formatDate(new Date(q.qualifiedAt), t.language)}</dd>
                          </div>
                        )}
                        {q.resultDigest && (
                          <div>
                            <dt>{t('Result digest')}</dt>
                            <dd>{q.resultDigest}</dd>
                          </div>
                        )}
                        {q.job?.code && (
                          <div>
                            <dt>{t('Refusal code')}</dt>
                            <dd>{q.job.code}</dd>
                          </div>
                        )}
                        <div>
                          <dt>{t('Job reference')}</dt>
                          <dd>{q.job?.id ?? t('Unavailable', undefined, 'figure')}</dd>
                        </div>
                        <div>
                          <dt>{t('Approved test ceiling')}</dt>
                          <dd>
                            {t('{cost} micro-USD; {tokens} tokens; {seconds} seconds', {
                              cost: limitText(q.maxCostMicros, t.language),
                              tokens: limitText(q.maxTotalTokens, t.language),
                              seconds: limitText(q.timeoutSeconds, t.language),
                            })}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {nextCursor && (
            <Link href={`?qualification_after=${nextCursor}#qualification-heading`}>
              {t('More capability evidence')}
            </Link>
          )}
        </section>
      </Card>
      <Card asChild>
        <section className="card" aria-labelledby="qualify-heading">
          <h2 id="qualify-heading">{t('Qualify a capability')}</h2>
          {purposes.length === 0 ? (
            <p className="muted">
              {t(
                'Enable a Knowledge purpose in this model’s details before requesting qualification.',
              )}
            </p>
          ) : (
            <form action={requestQualificationAction} className="fields">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="profileId" value={profile.id} />
              <input type="hidden" name="version" value={profile.version} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <p>
                {t(
                  'Requesting a test pauses this profile while it is checked. This request is pinned to profile version {version}; changing its configuration invalidates the evidence.',
                  { version: profile.version },
                )}
              </p>
              <Label>
                {t('Capability')}
                <NativeSelect name="purpose" required defaultValue="">
                  <option value="" disabled>
                    {t('Choose a capability')}
                  </option>
                  {purposes.map(([value, label]) => (
                    <option key={value} value={value}>
                      {t(label)}
                    </option>
                  ))}
                </NativeSelect>
              </Label>
              <Label>
                {t('Embedding dimensions')}
                <Input name="dimension" type="number" min="1" max="8192" />
                <small>
                  {t('Required only for semantic indexing. Leave blank for ranking and answers.')}
                </small>
              </Label>
              <Label>
                {t('Embedding space version')}
                <Input name="vectorSpaceVersion" maxLength={256} />
                <small>
                  {t(
                    'Your explicit space identifier, required only for indexing. The exact profile, dimension and space version stay bound together.',
                  )}
                </small>
              </Label>
              <ModelBoundsFields qualification t={t} />
              <p className="muted">
                {t(
                  'Native sign-in and the organization’s SSO policy apply. Recent second-factor verification is checked again when the request is saved.',
                )}
              </p>
              <div>
                <SubmitButton className="quiet">{t('Request capability test')}</SubmitButton>
              </div>
            </form>
          )}
        </section>
      </Card>
    </>
  );
}
