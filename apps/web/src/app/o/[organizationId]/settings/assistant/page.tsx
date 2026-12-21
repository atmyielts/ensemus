import { assessAgentDraft } from '@ensemus/application/agent-drafts';
import { getAssistantSetup } from '@ensemus/application/assistant-setup';
import { getAssistantSettings } from '@ensemus/application/personal-assistant';
import { can } from '@ensemus/domain/policy';
import Link from 'next/link';
import { SetupGuide } from '@/components/assistant/setup-guide';
import { SubmitButton } from '@/components/submit-button';
import { ActionLink, BackLink, Empty, ErrorNotice, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { getText, titled } from '@/server/language';
import { saveAssistantSettingsAction } from '@/server/my-assistant-actions';
import { webProductPorts } from '@/server/product-ports';
import { requireTenant } from '@/server/tenant';

export const generateMetadata = titled('Personal assistants');

export default async function AssistantSettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const t = await getText();
  const [{ organizationId }, query] = await Promise.all([params, searchParams]);
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const head = (
    <>
      <BackLink href={`${base}/settings`}>{t('Administration')}</BackLink>
      <PageHead
        title={t('Personal assistants')}
        description={t('One assistant for every employee. It sees only what that person can see.')}
      />
      <ErrorNotice code={query.error} t={t} />
    </>
  );
  if (!can(context.role, 'agent.publish'))
    return (
      <>
        {head}
        <Empty
          action={
            <ActionLink variant="secondary" href={`${base}/assistant`}>
              {t('Open My assistant')}
            </ActionLink>
          }
        >
          {t('Only owners and admins can change this.')}
        </Empty>
      </>
    );
  const settings = await getAssistantSettings(database, context);
  const ports = webProductPorts();
  const setup = await getAssistantSetup(database, context, ports);
  // A named reviewer, or a stronger assistant, means somebody else decides. The service checks this again.
  const { draft, review } = setup;
  const isElevated =
    review?.riskLevel === 'elevated' ||
    (draft !== null &&
      (await assessAgentDraft(context, ports, draft.answers)).riskLevel === 'elevated');
  const mayReview =
    !isElevated &&
    (!review?.reviewerMembershipId || review.reviewerMembershipId === context.membershipId);
  const chosen = settings.choices.find((each) => each.definitionId === settings.definitionId);
  return (
    <>
      {head}
      {query.saved && (
        <p className="notice good" role="status">
          {setup.ready
            ? t.parts('Everyone in your company has an assistant now. {link}', {
                link: <Link href={`${base}/assistant`}>{t('Try yours')}</Link>,
              })
            : t('Saved.')}
        </p>
      )}
      {!setup.ready && (
        <SetupGuide t={t} organizationId={organizationId} setup={setup} mayReview={mayReview} />
      )}
      <form className="card fields gap-above-large" action={saveAssistantSettingsAction}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <Label>
          {t('Everyone’s assistant')}
          <NativeSelect name="definitionId" defaultValue={settings.definitionId ?? ''}>
            <option value="">{t('None')}</option>
            {settings.definitionId && !chosen && (
              <option value={settings.definitionId}>{t('One that is no longer published')}</option>
            )}
            {settings.choices.map((choice) => (
              <option key={choice.definitionId} value={choice.definitionId}>
                {choice.name}
              </option>
            ))}
          </NativeSelect>
        </Label>
        {settings.choices.length === 0 && (
          <p className="muted">
            {t.parts('Assistants you have published appear here. {link}', {
              link: <Link href={`${base}/studio/agents`}>{t('Open assistant drafts')}</Link>,
            })}
          </p>
        )}
        {chosen && !chosen.canEmail && (
          <p className="notice">
            {t(
              '{name} cannot write email. To let it, publish a version that may use the email tool.',
              { name: chosen.name },
            )}
          </p>
        )}
        <Label className="choice">
          <input
            type="checkbox"
            name="selfApproveEmail"
            defaultChecked={settings.selfApproveEmail}
            disabled={!settings.mayAllowOwnApproval && !settings.selfApproveEmail}
          />
          <strong>{t('People approve their own assistant’s everyday email')}</strong>
          <small>
            {settings.mayAllowOwnApproval
              ? t(
                  'Confidential work, and any email where you require two people, still goes to someone else.',
                )
              : t('Only an owner can turn this on.')}
          </small>
        </Label>
        <Label className="choice">
          <input type="checkbox" name="voiceTyping" defaultChecked={settings.voiceTyping} />
          <strong>{t('Allow voice')}</strong>
          <small>
            {t(
              'Another company turns the sound into text: the browser’s maker, such as Google or Apple, or for Telegram the speech service this server is set up with.',
            )}
          </small>
        </Label>
        <div>
          <SubmitButton working={t('Saving')}>{t('Save')}</SubmitButton>
        </div>
      </form>
    </>
  );
}
