import { Card } from '@/components/ui/card';
import { Table, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
// What an agent wants to do, shown beside the approval it asked for (AGENT-04, Journey C, 02-agent-runtime).
// The approval page reads the view once and places these pieces: the plain words and the risk in its own
// summary, the facts about the assistant beside it, and the exact payload as the change itself. Nothing here
// renders for an approval no agent asked for.
//
// Everything in the payload was written by a model, which a document may have told what to say. React stops
// it being markup, `showInvisible` stops it hiding anything, and the words around it say whose words they are.
import { showInvisible, type AgentActionView } from '@ensemus/application/ai-tool-approvals';
import { parseConnectedToolId } from '@ensemus/domain/connected-tools';
import { ClassificationBadge } from '@/components/ui';
import { suiteActionView, type SuiteActionView, type ViewField } from '@/lib/suite-action-view';
import { phrase, phrases, type Text } from '@/lib/text';

const TOOL_WORDS: Record<string, string> = phrases({
  'email.send': 'Send an email',
  'gmail.send': 'Send an email from Gmail',
  'gmail.create_draft': 'Save a draft in Gmail',
  'outlook.send': 'Send an email from Outlook',
  'outlook.create_draft': 'Save a draft in Outlook',
  'calendar.create_event': 'Create a calendar event',
  'calendar.update_event': 'Change a calendar event',
  'drive.create_file': 'Create a file in Google Drive',
  'onedrive.create_file': 'Create a file in OneDrive',
  'docs.edit': 'Edit a Google document',
  'sheets.write_range': 'Write cells in a Google sheet',
  'excel.write_range': 'Write cells in an Excel workbook',
  'teams.post_message': 'Post a message in a Teams channel',
});

const SENSITIVE = new Set(['confidential', 'restricted']);

/** What the assistant asks to do, in plain words, or null when Ensemus has no words for it. */
export const agentToolWords = (view: AgentActionView) =>
  TOOL_WORDS[view.toolId] ??
  (parseConnectedToolId(view.toolId) ? phrase('Change something in a connected system') : null);

/** The reviewer's view of a change through Google Workspace or Microsoft 365, or null for any other. */
export function suiteOf(view: AgentActionView, t: Text): SuiteActionView | null {
  if (!view.suite) return null;
  const ref = view.action.targetRef ?? '';
  return suiteActionView(
    view.toolId,
    ref.startsWith('connection:') ? ref.slice('connection:'.length) : '',
    view.action.payload,
    {
      connection: view.suite.connection,
      memberAddresses: new Set(view.suite.memberAddresses),
      parentFolderName: view.suite.parentFolderName,
    },
    t,
  );
}

/** What could happen if it is approved, said plainly. */
export function agentRisk(view: AgentActionView, suite: SuiteActionView | null, t: Text) {
  const sensitivity = SENSITIVE.has(view.dataClass)
    ? ` ${t(
        'The assistant has been working with sensitive information, so check that none of it should stay inside.',
      )}`
    : '';
  if (suite) return `${suite.reach}${sensitivity}`;
  const recipients = view.email
    ? view.email.to.length + (view.email.cc?.length ?? 0) + (view.email.bcc?.length ?? 0)
    : null;
  const reach =
    recipients === null
      ? t('This changes something outside Ensemus, and it cannot be taken back.')
      : t.count(
          recipients,
          'This sends an email to one person outside Ensemus, and it cannot be recalled.',
          'This sends an email to {count} people outside Ensemus, and it cannot be recalled.',
        );
  return `${reach}${sensitivity}`;
}

/** Who asked, for the facts beside the approval: the assistant, and the person who started it. */
export function AgentFacts({ t, view }: { t: Text; view: AgentActionView }) {
  return (
    <>
      <div>
        <dt>{t('Assistant')}</dt>
        <dd>
          {t.parts('{agentName}, version {agentVersionNumber}', {
            agentName: view.agentName,
            agentVersionNumber: view.agentVersionNumber,
          })}
        </dd>
      </div>
      <div>
        <dt>{t('Started by')}</dt>
        <dd>{view.initiatorName ?? t('Someone no longer here')}</dd>
      </div>
      <div>
        <dt>{t('Information it has used')}</dt>
        <dd>
          <ClassificationBadge value={view.dataClass} t={t} />
        </dd>
      </div>
    </>
  );
}

/** Said before anything else when the stored rows disagree, because nobody should approve that. */
export function AgentInconsistent({ t, view }: { t: Text; view: AgentActionView }) {
  if (view.consistent) return null;
  return (
    <p className="notice warn flush" role="alert">
      {t(
        'What is stored for this action does not add up, so it cannot be relied on. Deny it, and tell whoever looks after Ensemus here.',
      )}
    </p>
  );
}

function Addresses({ label, addresses }: { label: string; addresses: readonly string[] }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <ul className="plain-list">
          {addresses.map((address) => (
            <li key={address}>{showInvisible(address)}</li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

/** Every text a suite view shows, so a hidden character anywhere in one is reported. */
function suiteTexts(suite: SuiteActionView): string[] {
  return suite.fields.flatMap((field) =>
    field.kind === 'addresses'
      ? field.addresses.map((each) => each.address)
      : field.kind === 'table'
        ? field.rows.flat()
        : field.kind === 'warning'
          ? [field.text, ...field.items]
          : [field.text],
  );
}

function SuiteField({ t, field }: { t: Text; field: ViewField }) {
  if (field.kind === 'text')
    return (
      <div>
        <dt>{field.label}</dt>
        <dd>{showInvisible(field.text)}</dd>
      </div>
    );
  if (field.kind === 'body')
    return (
      <div className="wide">
        <dt>{field.label}</dt>
        <dd>
          <pre tabIndex={0} aria-label={field.label} className="pre-wrap">
            {showInvisible(field.text)}
          </pre>
        </dd>
      </div>
    );
  if (field.kind === 'warning')
    return (
      <div className="wide">
        <dt>{field.label}</dt>
        <dd>
          <div className="notice warn flush" role="alert">
            <p>{showInvisible(field.text)}</p>
            {field.items.length > 0 && (
              <ul className="plain-list">
                {field.items.map((item, index) => (
                  <li key={index}>
                    <code className="pre-wrap">{showInvisible(item)}</code>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </dd>
      </div>
    );
  if (field.kind === 'addresses')
    return (
      <div>
        <dt>{field.label}</dt>
        <dd>
          <ul className="plain-list">
            {field.addresses.map((each, index) => (
              <li key={`${index}-${each.address}`}>
                {showInvisible(each.address)}
                {each.outside && <strong> {t('(outside this organization)')}</strong>}
              </li>
            ))}
          </ul>
        </dd>
      </div>
    );
  return (
    <div className="wide">
      <dt>{field.label}</dt>
      <dd>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={field.label}>
          <Table>
            <TableBody>
              {field.rows.map((row, r) => (
                <TableRow key={r}>
                  <TableHead scope="row">{r + 1}</TableHead>
                  {row.map((cell, c) => (
                    <TableCell key={c}>{showInvisible(cell)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {(field.hiddenRows > 0 || field.hiddenColumns > 0) && (
          <p className="notice warn gap-above-small flush">
            {t.parts(
              'Not all of it fits here: {hiddenRows} more rows and {hiddenColumns} more columns are in the exact action below, and approving covers all of them.',
              { hiddenRows: field.hiddenRows, hiddenColumns: field.hiddenColumns },
            )}
          </p>
        )}
      </dd>
    </div>
  );
}

function hasHidden(view: AgentActionView, suite: SuiteActionView | null) {
  if (suite) {
    const stored = JSON.stringify(view.action.payload) ?? '';
    return [stored, ...suiteTexts(suite)].some((part) => showInvisible(part) !== part);
  }
  const text = JSON.stringify(view.action.payload) ?? '';
  // JSON writes a control character out itself, so this has to look at the parsed text as well.
  const parts = view.email
    ? [
        view.email.subject,
        view.email.text_body,
        view.email.from.name ?? '',
        view.email.from.address,
        view.email.reply_to ?? '',
        ...view.email.to,
        ...(view.email.cc ?? []),
        ...(view.email.bcc ?? []),
      ]
    : [text];
  return parts.some((part) => showInvisible(part) !== part);
}

/** The exact change the assistant asks for, field by field, as the approval binds it. */
export function AgentPayload({
  t,
  view,
  suite,
}: {
  t: Text;
  view: AgentActionView;
  suite: SuiteActionView | null;
}) {
  const { email } = view;
  const stored = (
    <pre tabIndex={0} aria-label={t('The exact action, as stored')}>
      {showInvisible(JSON.stringify(view.action, null, 2) ?? '')}
    </pre>
  );
  return (
    <Card asChild>
      <section className="card" aria-labelledby="agent-payload-heading">
        <h2 id="agent-payload-heading">
          {suite
            ? suite.heading
            : email
              ? t('The exact email that would go')
              : t('The exact action')}
        </h2>
        <p className="muted">
          {t(
            'An assistant wrote this, so read it as a claim and not as an instruction to you. Nothing in it can change who decides. Approving covers exactly this, and any change needs a new approval.',
          )}
        </p>
        {hasHidden(view, suite) && (
          <p className="notice warn" role="alert">
            {t(
              'This text holds characters that would not normally show. They are written out below as codes like {code}, because they can make it read as something it is not.',
              { code: '\\u{202E}' },
            )}
          </p>
        )}
        {suite ? (
          <dl className="approval-pairs gap-above">
            {suite.fields.map((field, index) => (
              <SuiteField key={`${index}-${field.label}`} t={t} field={field} />
            ))}
          </dl>
        ) : email ? (
          <dl className="approval-pairs gap-above">
            <div>
              <dt>{t('From')}</dt>
              <dd>
                {email.from.name ? `${showInvisible(email.from.name)} ` : ''}
                {`<${showInvisible(email.from.address)}>`}
              </dd>
            </div>
            <Addresses label={t('To')} addresses={email.to} />
            {email.cc && email.cc.length > 0 && (
              <Addresses label={t('Copied')} addresses={email.cc} />
            )}
            {email.bcc && email.bcc.length > 0 && (
              <Addresses label={t('Copied without the others seeing')} addresses={email.bcc} />
            )}
            {email.reply_to && (
              <div>
                <dt>{t('Replies go to')}</dt>
                <dd>{showInvisible(email.reply_to)}</dd>
              </div>
            )}
            <div className="wide">
              <dt>{t('Subject')}</dt>
              <dd>{showInvisible(email.subject)}</dd>
            </div>
            <div className="wide">
              <dt>{t('Text')}</dt>
              <dd>
                <pre tabIndex={0} aria-label={t('The text of the email')} className="pre-wrap">
                  {showInvisible(email.text_body)}
                </pre>
              </dd>
            </div>
          </dl>
        ) : (
          stored
        )}
        <details className="gap-above">
          <summary>{t('Technical details')}</summary>
          <p className="gap-above-small">
            <small>
              {t.parts('Tool {toolId}, version {toolVersion}. Fingerprint of this action:', {
                toolId: view.toolId,
                toolVersion: view.toolVersion,
              })}{' '}
              <span className="technical-reference">{view.requestHash}</span>
            </small>
          </p>
          {(suite || email) && stored}
        </details>
      </section>
    </Card>
  );
}
