'use client';

// "Copy and change" for a rule (ADR-072): a form filled in from the saved one. Without JavaScript every box
// shows, each saying when it counts. With it, only the ones that count do.
import Link from 'next/link';
import { useActionState, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  ACTION_WORDS,
  EMPTY_STEP,
  RULE_STEPS,
  TRIGGER_WORDS,
  type RuleDraft,
  type RuleStep,
} from '@/lib/rule-words';
import { WORK_STATUS_LABEL } from '@/lib/work-view';
import { replaceRuleAction, type ReplaceRuleState } from '@/server/automation-rule-actions';
import { SubmitButton } from '../submit-button';
import { ErrorNotice } from '../ui';

const CATEGORIES = [
  ['invoice', 'Invoices'],
  ['order', 'Orders'],
  ['complaint', 'Complaints'],
  ['question', 'Questions'],
  ['other', 'Everything else'],
] as const;
/** What sets a rule off about work that already exists. The others bring something new. */
const ON_WORK = ['overdue', 'due_soon', 'status_changed', 'owner_changed'];
const INITIAL: ReplaceRuleState = {};
const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

type Choices = {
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
  const [state, action] = useActionState(replaceRuleAction.bind(null, organizationId), INITIAL);
  const back = `/o/${organizationId}/automation/rules`;
  if (state.hookToken)
    return (
      <section className="card fields" role="status">
        <p>
          Saved, and the old rule is gone. Send a POST to this address to set the new one off. It is
          shown only now: keep it secret, like a password.
        </p>
        <p>
          <code>/api/rules/{state.hookToken}</code>
        </p>
        <div>
          <Link className="button secondary" href={back}>
            Back to rules
          </Link>
        </div>
      </section>
    );
  return (
    <form className="card fields" action={action}>
      <ErrorNotice code={state.code} />
      <input type="hidden" name="id" value={rule.id} />
      <input type="hidden" name="version" value={rule.version} />
      {/* Starts again from what came back after a refusal. */}
      <RuleFields key={state.revision ?? 0} draft={state.values ?? draft} {...choices} />
      <div className="row">
        <SubmitButton working="Saving">Save and end the old one</SubmitButton>
        <Link className="button secondary" href={back}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

function RuleFields({ draft, projects, members }: { draft: RuleDraft } & Choices) {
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
        Name
        <Input name="name" required maxLength={80} autoComplete="off" defaultValue={draft.name} />
      </Label>
      <div className="form-section">
        <h2 id="rule-when">When</h2>
        <fieldset className="group fields" aria-labelledby="rule-when">
          <Label>
            What sets it off
            <NativeSelect
              name="trigger"
              defaultValue={draft.trigger}
              onChange={(event) => setTrigger(event.target.value)}
            >
              {TRIGGER_WORDS.map((one) => (
                <option key={one.value} value={one.value}>
                  {one.label}
                </option>
              ))}
            </NativeSelect>
          </Label>
          {shows('overdue', 'due_soon') && (
            <Label>
              Days{scripted ? '' : ', for overdue or due soon'}
              <small>How many days overdue, or how many days before it is due.</small>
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
              To this status{scripted ? '' : ', when it changes status'}
              <NativeSelect name="to" defaultValue={draft.to}>
                <option value="">Any status</option>
                {Object.entries(WORK_STATUS_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </Label>
          )}
          {shows('email_received') && (
            <Label>
              Only this kind of email{scripted ? '' : ', when an email arrives'}
              <NativeSelect name="emailCategory" defaultValue={draft.emailCategory}>
                <option value="">Any email</option>
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </Label>
          )}
          {shows(...ON_WORK) && (
            <>
              <Label>
                Only work in this project{scripted ? '' : ', for work that already exists'}
                <NativeSelect name="projectId" defaultValue={draft.projectId}>
                  <option value="">Any project</option>
                  {lostProject && (
                    <option value={draft.projectId}>
                      The project it had, which is not in this list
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
                Only work that is{scripted ? '' : ', for work that already exists'}
                <small>A rule never acts on confidential or restricted work.</small>
                <NativeSelect name="classification" defaultValue={draft.classification}>
                  <option value="">Public or internal</option>
                  <option value="public">Public</option>
                  <option value="internal">Internal</option>
                </NativeSelect>
              </Label>
            </>
          )}
        </fieldset>
      </div>
      <div className="form-section">
        <h2 id="rule-then">Then</h2>
        <p className="muted">
          For an email or a web address, one step has to create work, and no step can give work away
          or move its due date. For the others, no step can create work.
        </p>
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
}: {
  index: number;
  step: RuleStep;
  kind: string;
  onKind: (kind: string) => void;
  scripted: boolean;
  members: Choices['members'];
}) {
  const shows = (...wanted: string[]) => !scripted || wanted.includes(kind);
  const who = step.who || 'owner';
  const named = who === 'owner' || who === 'rule_owner';
  const lostPerson = !named && !members.some((one) => one.membershipId === who);
  return (
    <fieldset className="group fields">
      <legend>Step {index + 1}</legend>
      <Label>
        What it does
        <NativeSelect
          name={`kind${index}`}
          defaultValue={step.kind}
          onChange={(event) => onKind(event.target.value)}
        >
          <option value="">{index === 0 ? 'Choose what it does' : 'Nothing more'}</option>
          {ACTION_WORDS.map((one) => (
            <option key={one.value} value={one.value}>
              {one.label}
            </option>
          ))}
        </NativeSelect>
      </Label>
      {shows('alert', 'reassign') && (
        <Label>
          Who{scripted ? '' : ', to alert or give the work to'}
          <NativeSelect name={`who${index}`} defaultValue={who}>
            {(!scripted || kind === 'alert') && (
              <>
                <option value="owner">The work’s owner</option>
                <option value="rule_owner">You</option>
              </>
            )}
            {lostPerson && <option value={who}>Someone who is no longer here</option>}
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
              ? 'What the comment says'
              : 'Title of the new work'
            : 'What the comment says, or the title of the new work'}
          {shows('create_work') && (
            <small>
              In a title, {'{title}'} and {'{from}'} are filled in from what arrived.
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
          Days later{scripted ? '' : ', to move the due date'}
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
