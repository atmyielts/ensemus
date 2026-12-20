'use client';

// "Copy and change" for a rule (ADR-072): a form filled in from the saved one. Without JavaScript every box
// shows, each saying when it counts. With it, only the ones that count do.
import Link from 'next/link';
import { useActionState, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { useText } from '@/components/words';
import { phrases } from '@/lib/text';
import { EMPTY_STEP, RULE_STEPS, type RuleDraft, type RuleStep } from '@/lib/rule-words';
import {
  createRuleAction,
  replaceRuleAction,
  type NewRuleState,
  type ReplaceRuleState,
} from '@/server/automation-rule-actions';
import { SubmitButton } from '../submit-button';
import { ErrorNotice } from '../ui';

const CATEGORIES = [
  ...phrases([
    ['invoice', 'Invoices'],
    ['order', 'Orders'],
    ['complaint', 'Complaints'],
    ['question', 'Questions'],
  ] as const),
  ['other', ''],
] as const;
/** What sets a rule off about work that already exists. The others bring something new. */
const ON_WORK = ['overdue', 'due_soon', 'status_changed', 'owner_changed'];
const INITIAL: ReplaceRuleState = {};
const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/** A choice already in the person's language. */
type Choice = { value: string; label: string };
type Choices = {
  /** What can set a rule off, what it can do, and each status work can have. */
  triggers: readonly Choice[];
  does: readonly Choice[];
  statuses: readonly Choice[];
  projects: ReadonlyArray<{ id: string; name: string }>;
  members: ReadonlyArray<{ membershipId: string; name: string }>;
};

export function RuleForm({
  organizationId,
  rule,
  draft,
  ...choices
}: {
  organizationId: string;
  rule: { id: string; version: number };
  draft: RuleDraft;
} & Choices) {
  const t = useText('rule-form');
  const [state, action] = useActionState(replaceRuleAction.bind(null, organizationId), INITIAL);
  const back = `/o/${organizationId}/automation/rules`;
  if (state.hookToken)
    return (
      <section className="card fields" role="status">
        <p>
          {t(
            'Saved, and the old rule is gone. Send a POST to this address to set the new one off. It is shown only now: keep it secret, like a password.',
          )}
        </p>
        <p>
          <code>/api/rules/{state.hookToken}</code>
        </p>
        <div>
          <Link className="button secondary" href={back}>
            {t('Back to rules')}
          </Link>
        </div>
      </section>
    );
  return (
    <form className="card fields" action={action}>
      <ErrorNotice code={state.code} message={state.message} />
      <input type="hidden" name="id" value={rule.id} />
      <input type="hidden" name="version" value={rule.version} />
      {/* Starts again from what came back after a refusal. */}
      <RuleFields key={state.revision ?? 0} draft={state.values ?? draft} {...choices} />
      <div className="row">
        <SubmitButton working={t('Saving')}>{t('Save and end the old one')}</SubmitButton>
        <Link className="button secondary" href={back}>
          {t('Cancel')}
        </Link>
      </div>
    </form>
  );
}

const BLANK: RuleDraft = {
  name: '',
  trigger: 'overdue',
  days: '1',
  to: '',
  emailCategory: '',
  projectId: '',
  classification: '',
  steps: [],
};
const NEW: NewRuleState = {};

/** A new rule, read from top to bottom: when this happens, do this, and whether to ask first (ADR-078 D5). */
export function NewRuleForm({ organizationId, ...choices }: { organizationId: string } & Choices) {
  const t = useText('rule-form');
  const [state, action] = useActionState(createRuleAction.bind(null, organizationId), NEW);
  if (state.hookToken)
    return (
      <div className="fields" role="status">
        <p>
          {state.start === 'ask'
            ? t(
                'Saved, and paused until you turn it on below. Once it is on, a POST to this address sets it off. It is shown only now: keep it secret, like a password.',
              )
            : t(
                'Saved. Send a POST to this address to set the rule off. It is shown only now: keep it secret, like a password.',
              )}
        </p>
        <p>
          <code className="break-all">/api/rules/{state.hookToken}</code>
        </p>
      </div>
    );
  const start = state.start ?? 'ask';
  return (
    <form className="fields" action={action}>
      <ErrorNotice code={state.code} message={state.message} />
      <div key={state.revision ?? 0} className="contents">
        <RuleFields draft={state.values ?? BLANK} heading="h3" {...choices} />
        <div className="form-section">
          <h3 id="rule-start">{t('Ask me first')}</h3>
          <fieldset className="group fields" aria-labelledby="rule-start">
            <Label className="choice">
              <input type="radio" name="start" value="ask" defaultChecked={start === 'ask'} />
              <strong>{t('Yes, ask me first')}</strong>
              <small>{t('It is saved paused, and does nothing until you turn it on.')}</small>
            </Label>
            <Label className="choice">
              <input type="radio" name="start" value="now" defaultChecked={start === 'now'} />
              <strong>{t('No, start it now')}</strong>
              <small>{t('It starts within a minute.')}</small>
            </Label>
          </fieldset>
          <p className="muted">{t('Once it is on, it acts as you, and does not ask each time.')}</p>
        </div>
      </div>
      <div>
        <SubmitButton working={t('Saving')}>{t('Save rule')}</SubmitButton>
      </div>
    </form>
  );
}

function RuleFields({
  draft,
  heading: Heading = 'h2',
  projects,
  members,
  triggers,
  does,
  statuses,
}: { draft: RuleDraft; heading?: 'h2' | 'h3' } & Choices) {
  const t = useText('rule-form');
  const scripted = useSyncExternalStore(subscribe, inBrowser, onServer);
  const [trigger, setTrigger] = useState(draft.trigger);
  const [kinds, setKinds] = useState(() =>
    Array.from({ length: RULE_STEPS }, (_, index) => draft.steps[index]?.kind ?? ''),
  );
  const shows = (...wanted: string[]) => !scripted || wanted.includes(trigger);
  // One empty step after the last used one, so there is always somewhere to add another.
  const used = kinds.reduce((last, kind, index) => (kind ? index + 1 : last), 0);
  const steps = scripted ? Math.min(RULE_STEPS, used + 1) : RULE_STEPS;
  const lostProject = draft.projectId && !projects.some((one) => one.id === draft.projectId);
  return (
    <>
      <Label>
        {t('Name')}
        <Input name="name" required maxLength={80} autoComplete="off" defaultValue={draft.name} />
      </Label>
      <div className="form-section">
        <Heading id="rule-when">{t('When this happens')}</Heading>
        <fieldset className="group fields" aria-labelledby="rule-when">
          <Label>
            {t('What sets it off')}
            <NativeSelect
              name="trigger"
              defaultValue={draft.trigger}
              onChange={(event) => setTrigger(event.target.value)}
            >
              {triggers.map((one) => (
                <option key={one.value} value={one.value}>
                  {one.label}
                </option>
              ))}
            </NativeSelect>
          </Label>
          {shows('overdue', 'due_soon') && (
            <Label>
              {t(scripted ? 'Days' : 'Days, for overdue or due soon')}
              <small>{t('How many days overdue, or how many days before it is due.')}</small>
              <Input
                name="days"
                type="number"
                inputMode="numeric"
                min={0}
                max={365}
                defaultValue={draft.days || '1'}
              />
            </Label>
          )}
          {shows('status_changed') && (
            <Label>
              {t(scripted ? 'To this status' : 'To this status, when it changes status')}
              <NativeSelect name="to" defaultValue={draft.to}>
                <option value="">{t('Any status')}</option>
                {statuses.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </Label>
          )}
          {shows('email_received') && (
            <Label>
              {t(
                scripted
                  ? 'Only this kind of email'
                  : 'Only this kind of email, when an email arrives',
              )}
              <NativeSelect name="emailCategory" defaultValue={draft.emailCategory}>
                <option value="">{t('Any email')}</option>
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {value === 'other'
                      ? t('Everything else', undefined, 'kind of email')
                      : t(label)}
                  </option>
                ))}
              </NativeSelect>
            </Label>
          )}
          {shows(...ON_WORK) && (
            <>
              <Label>
                {t(
                  scripted
                    ? 'Only work in this project'
                    : 'Only work in this project, for work that already exists',
                )}
                <NativeSelect name="projectId" defaultValue={draft.projectId}>
                  <option value="">{t('Any project')}</option>
                  {lostProject && (
                    <option value={draft.projectId}>
                      {t('The project it had, which is not in this list')}
                    </option>
                  )}
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </NativeSelect>
              </Label>
              <Label>
                {t(
                  scripted
                    ? 'Only work that is'
                    : 'Only work that is, for work that already exists',
                )}
                <small>{t('A rule never acts on confidential or restricted work.')}</small>
                <NativeSelect name="classification" defaultValue={draft.classification}>
                  <option value="">{t('Public or internal')}</option>
                  <option value="public">{t('Public')}</option>
                  <option value="internal">{t('Internal')}</option>
                </NativeSelect>
              </Label>
            </>
          )}
        </fieldset>
      </div>
      <div className="form-section">
        <Heading id="rule-then">{t('Do this')}</Heading>
        <details>
          <summary>{t('Which steps fit together')}</summary>
          <p className="muted">
            {t(
              'For an email or a web address, one step has to create work, and no step can give work away or move its due date. For the others, no step can create work.',
            )}
          </p>
        </details>
        {Array.from({ length: steps }, (_, index) => (
          <StepFields
            key={index}
            index={index}
            step={draft.steps[index] ?? EMPTY_STEP}
            kind={kinds[index] ?? ''}
            onKind={(kind) =>
              setKinds((before) => before.map((one, at) => (at === index ? kind : one)))
            }
            scripted={scripted}
            members={members}
            does={does}
          />
        ))}
      </div>
    </>
  );
}

function StepFields({
  index,
  step,
  kind,
  onKind,
  scripted,
  members,
  does,
}: {
  index: number;
  step: RuleStep;
  kind: string;
  onKind: (kind: string) => void;
  scripted: boolean;
  members: Choices['members'];
  does: Choices['does'];
}) {
  const t = useText('rule-form');
  const shows = (...wanted: string[]) => !scripted || wanted.includes(kind);
  const who = step.who || 'owner';
  const named = who === 'owner' || who === 'rule_owner';
  const lostPerson = !named && !members.some((one) => one.membershipId === who);
  return (
    <fieldset className="group fields">
      <legend>{t('Step {number}', { number: index + 1 })}</legend>
      <Label>
        {t('What it does')}
        <NativeSelect
          name={`kind${index}`}
          defaultValue={step.kind}
          onChange={(event) => onKind(event.target.value)}
        >
          <option value="">
            {index === 0 ? t('Choose what it does') : t('Nothing more', undefined, 'rule step')}
          </option>
          {does.map((one) => (
            <option key={one.value} value={one.value}>
              {one.label}
            </option>
          ))}
        </NativeSelect>
      </Label>
      {shows('alert', 'reassign') && (
        <Label>
          {t(scripted ? 'Who' : 'Who, to alert or give the work to')}
          <NativeSelect name={`who${index}`} defaultValue={who}>
            {(!scripted || kind === 'alert') && (
              <>
                <option value="owner">{t('The work’s owner')}</option>
                <option value="rule_owner">{t('You')}</option>
              </>
            )}
            {lostPerson && <option value={who}>{t('Someone who is no longer here')}</option>}
            {members.map((member) => (
              <option key={member.membershipId} value={member.membershipId}>
                {member.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
      )}
      {shows('comment', 'create_work') && (
        <Label>
          {scripted
            ? kind === 'comment'
              ? t('What the comment says')
              : t('Title of the new work')
            : t('What the comment says, or the title of the new work')}
          {shows('create_work') && (
            <small>
              {t('In a title, {title} and {from} are filled in from what arrived.', {
                title: '{title}',
                from: '{from}',
              })}
            </small>
          )}
          <Input
            name={`text${index}`}
            maxLength={kind === 'create_work' ? 200 : 1000}
            autoComplete="off"
            defaultValue={step.text}
          />
        </Label>
      )}
      {shows('move_due') && (
        <Label>
          {t(scripted ? 'Days later' : 'Days later, to move the due date')}
          <Input
            name={`days${index}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            defaultValue={step.days || '1'}
          />
        </Label>
      )}
    </fieldset>
  );
}
