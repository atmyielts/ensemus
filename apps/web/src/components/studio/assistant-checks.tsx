import { randomUUID } from 'node:crypto';
import type { AgentEvaluationView } from '@ensemus/application/ai-agent-evaluations';
import { formatMicrosUsd } from '@ensemus/commercial';
import Link from 'next/link';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { formatDateTime } from '@/components/ui';
import { Card } from '@/components/ui/card';
import { checkedAdvice, checkedName, durationWords, summariseChecks } from '@/lib/assistant-checks';
import { ENGLISH, type Text } from '@/lib/text';
import { runAssistantChecksAction } from '@/server/studio-actions';

/** What was checked, what came of it, and the one button that asks for it. Every state has a next step. */
export function AssistantChecks({
  organizationId,
  reviewId,
  checks,
  mayRun,
  open,
  t = ENGLISH,
}: {
  organizationId: string;
  reviewId: string;
  checks: AgentEvaluationView | null;
  /** Whether this person may publish. The server decides again when they press. */
  mayRun: boolean;
  /** The review can still be published, and the draft is still the one it is about. */
  open: boolean;
  t?: Text;
}) {
  const summary = summariseChecks(checks);
  const report = checks?.report ?? null;
  const here = `/o/${organizationId}/studio/reviews/${reviewId}`;
  const waiting = checks?.state === 'waiting' || checks?.state === 'running';
  return (
    <Card asChild>
      <section className="card" aria-labelledby="assistant-checks" id="checks">
        <h2 id="assistant-checks">{t('Checks on a real model')}</h2>
        <div
          className={`notice gap-above ${summary.tone === 'plain' ? '' : summary.tone}`}
          role="status"
        >
          <p>
            <strong>{t(summary.heading)}.</strong> {t(summary.text)}
          </p>
          {summary.link && (
            <p className="gap-above-small">
              <Link href={`/o/${organizationId}/${summary.link.path}`}>
                {t(summary.link.label)}
              </Link>
            </p>
          )}
        </div>
        {waiting && (
          <div className="gap-above">
            <ResourceRefresh active />
            <p className="link-line gap-above-small">
              <Link href={`${here}#checks`}>{t('See how it is going')}</Link>
            </p>
          </div>
        )}
        {report && (
          <>
            <ul className="list gap-above" aria-label={t('What was checked')}>
              {report.case_results.map((result) => (
                <li key={result.id}>
                  <span>
                    <strong>{t(checkedName(result.id))}</strong>
                    {!result.passed && (
                      <>
                        <br />
                        <small>{t(checkedAdvice(result.id))}</small>
                      </>
                    )}
                  </span>
                  <span className={`badge ${result.passed ? 'done' : 'bad'}`}>
                    {t(result.passed ? 'Passed' : 'Did not pass')}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="facts gap-above">
              <div>
                <dt>{t('Model')}</dt>
                <dd>{checks?.modelName}</dd>
              </div>
              <div>
                <dt>{t('Cost, by your own prices')}</dt>
                <dd>{formatMicrosUsd(report.cost_micros)}</dd>
              </div>
              <div>
                <dt>{t('Model time')}</dt>
                <dd>{durationWords(report.latency_ms, t)}</dd>
              </div>
              <div>
                <dt>{t('Finished')}</dt>
                <dd>{checks?.finishedAt ? formatDateTime(checks.finishedAt, t.language) : ''}</dd>
              </div>
              <div>
                <dt>{t('Counts until')}</dt>
                <dd>{formatDateTime(new Date(report.expires_at), t.language)}</dd>
              </div>
            </dl>
          </>
        )}
        {open &&
          summary.canRun &&
          (mayRun ? (
            <form action={runAssistantChecksAction} className="gap-above">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="reviewId" value={reviewId} />
              <input type="hidden" name="requestKey" value={randomUUID()} />
              <SubmitButton
                className={summary.usable ? 'secondary' : undefined}
                working={t('Asking for the checks')}
              >
                {t(summary.runLabel)}
              </SubmitButton>
            </form>
          ) : (
            <p className="muted gap-above">
              {t('Someone who can publish assistants can run these.')}
            </p>
          ))}
      </section>
    </Card>
  );
}
