import type { AssistantSetup, SetupStep } from '@ensemus/application/assistant-setup';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { templateWords } from '@/components/automation/template-words';
import { ResourceRefresh } from '@/components/resource-refresh';
import { SubmitButton } from '@/components/submit-button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { summariseChecks } from '@/lib/assistant-checks';
import { phrases, type Text } from '@/lib/text';
import {
  approveAssistantAction,
  checkAssistantAction,
  giveAssistantToEveryoneAction,
  prepareAssistantAction,
  setMonthlyLimitAction,
} from '@/server/assistant-setup-actions';
import { ActionLink } from '../ui';

const STEPS: ReadonlyArray<{ key: SetupStep; title: string }> = phrases([
  { key: 'model', title: 'Connect an AI model' },
  { key: 'budget', title: 'Set a monthly spending limit' },
  { key: 'prepare', title: 'Prepare the assistant' },
  { key: 'read', title: 'Read what it may do, and approve it' },
  { key: 'check', title: 'Try it on your AI model' },
  { key: 'give', title: 'Give it to everyone' },
]);

/**
 * Everything between "we have no assistant" and "everybody has one", in order, on one page (ADR-080). Only the
 * step that is next has a button. The ones done stay in sight, and the full pages are linked from the step.
 */
export function SetupGuide({
  t,
  organizationId,
  setup,
  mayReview,
}: {
  t: Text;
  organizationId: string;
  setup: AssistantSetup;
  /** The company's rules let this person decide the review. */
  mayReview: boolean;
}) {
  const base = `/o/${organizationId}`;
  const at = STEPS.findIndex(({ key }) => key === setup.next);
  const hidden = <input type="hidden" name="organizationId" value={organizationId} />;
  const { draft, rehearsal, review } = setup;

  const body: Record<SetupStep, ReactNode> = {
    model: (
      <>
        <p>
          {t(
            'Assistants think with an AI model. Use an account your company has, or one it runs itself, and add its key there.',
          )}
        </p>
        <div>
          <ActionLink href={`${base}/settings/models`}>{t('Open AI models')}</ActionLink>
        </div>
      </>
    ),
    budget: (
      <form className="fields" action={setMonthlyLimitAction}>
        {hidden}
        <Label>
          {t('The most assistants may spend this month, in US dollars')}
          <small>{t('They stop when it is reached. You can change it at any time.')}</small>
          <Input name="limitUsd" required inputMode="decimal" autoComplete="off" />
        </Label>
        <div>
          <SubmitButton working={t('Saving')}>{t('Set the limit')}</SubmitButton>
        </div>
      </form>
    ),
    prepare:
      rehearsal && (rehearsal.status === 'queued' || rehearsal.status === 'running') ? (
        <>
          <p>{t('It is being rehearsed on a made-up example. This takes a moment.')}</p>
          <ResourceRefresh active />
          <p>
            <Link href={`${base}/settings/assistant`}>{t('See how it is going')}</Link>
          </p>
        </>
      ) : (
        <>
          {rehearsal && draft && (
            <p className="notice warn">
              {t.parts('The last rehearsal did not pass. {link}', {
                link: (
                  <Link href={`${base}/studio/agents/${draft.id}`}>{t('Open the assistant')}</Link>
                ),
              })}
            </p>
          )}
          <p>
            {t(
              'Ensemus adds a ready-made personal assistant and rehearses it. Nobody can use it yet.',
            )}
          </p>
          <form className="fields" action={prepareAssistantAction}>
            {hidden}
            {!draft?.answers.maxCostMicros && (
              <Label>
                {t('The most one request may cost, in US dollars')}
                <small>{t('It stops at this amount. You can change it later.')}</small>
                <Input
                  name="limitUsd"
                  required
                  inputMode="decimal"
                  autoComplete="off"
                  defaultValue="0.50"
                />
              </Label>
            )}
            <div>
              <SubmitButton working={t('Preparing')}>{t('Prepare it')}</SubmitButton>
            </div>
          </form>
        </>
      ),
    read: draft && (
      <>
        <p>
          {t(
            'It answers questions and writes drafts, using only what the person asking can see. It cannot send, pay or sign anything.',
          )}
        </p>
        <ul className="m-0 grid list-disc gap-1 pl-5 wrap-anywhere">
          {draft.answers.boundaries.map((rule) => (
            <li key={rule}>{templateWords(rule, t)}</li>
          ))}
        </ul>
        <p>
          <Link href={`${base}/studio/agents/${draft.id}`}>{t('Read or change every detail')}</Link>
        </p>
        {mayReview ? (
          <form className="fields" action={approveAssistantAction}>
            {hidden}
            <input type="hidden" name="shownHash" value={draft.specSha256 ?? ''} />
            <Label className="check">
              <input type="checkbox" required />
              {t('I have read what it may do.')}
            </Label>
            <div>
              <SubmitButton working={t('Approving')}>{t('Approve it')}</SubmitButton>
            </div>
          </form>
        ) : (
          <p className="notice">
            {t('Because of what it may do, a colleague has to approve this one.')}{' '}
            <Link
              href={
                review ? `${base}/studio/reviews/${review.id}` : `${base}/studio/agents/${draft.id}`
              }
            >
              {review ? t('Open the review') : t('Ask a colleague to review it')}
            </Link>
          </p>
        )}
      </>
    ),
    check: <Checks t={t} base={base} setup={setup} hidden={hidden} />,
    give: (
      <>
        <p>
          {t(
            'Every employee, now and later, gets their own “My assistant”. You can change or stop it here at any time.',
          )}
        </p>
        <form action={giveAssistantToEveryoneAction}>
          {hidden}
          <SubmitButton working={t('Switching it on')}>{t('Give it to everyone')}</SubmitButton>
        </form>
      </>
    ),
  };

  return (
    <Card asChild>
      <section className="card" id="setup" aria-labelledby="setup-heading">
        <h2 id="setup-heading">{t('Switch assistants on')}</h2>
        <p className="muted">
          {t('Step {step} of {count}. Everything you finish is kept, so you can come back later.', {
            step: at + 1,
            count: STEPS.length,
          })}
        </p>
        <ol className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0">
          {STEPS.map(({ key, title }, index) => {
            const isNext = index === at;
            // A limit or a model can be missing again later, so each is told by its own record.
            const isDone =
              key === 'model' ? setup.hasModel : key === 'budget' ? setup.hasBudget : index < at;
            return (
              <li
                key={key}
                className="grid min-w-0 grid-cols-1 gap-3 border-t border-border pt-4"
                aria-current={isNext ? 'step' : undefined}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className={isNext || isDone ? 'm-0' : 'm-0 text-muted-foreground'}>
                    {index + 1}. {t(title)}
                  </h3>
                  {isDone && !isNext && (
                    <span className="badge done shrink-0">{t('Done', undefined, 'step')}</span>
                  )}
                </div>
                {isNext && body[key]}
              </li>
            );
          })}
        </ol>
      </section>
    </Card>
  );
}

function Checks({
  t,
  base,
  setup,
  hidden,
}: {
  t: Text;
  base: string;
  setup: AssistantSetup;
  hidden: ReactNode;
}) {
  const summary = summariseChecks(setup.checks);
  const live = setup.checks?.state === 'waiting' || setup.checks?.state === 'running';
  return (
    <>
      <div className={`notice ${summary.tone === 'plain' ? '' : summary.tone}`} role="status">
        <p>
          <strong>{t(summary.heading)}.</strong> {t(summary.text)}
        </p>
        {summary.link && (
          <p>
            <Link href={`${base}/${summary.link.path}`}>{t(summary.link.label)}</Link>
          </p>
        )}
      </div>
      {live && <ResourceRefresh active />}
      {setup.checks?.report && setup.review && (
        <p>
          <Link href={`${base}/studio/reviews/${setup.review.id}#checks`}>
            {t('See every check')}
          </Link>
        </p>
      )}
      {summary.canRun && (
        <form action={checkAssistantAction}>
          {hidden}
          <SubmitButton working={t('Asking for the checks')}>{t(summary.runLabel)}</SubmitButton>
        </form>
      )}
    </>
  );
}
