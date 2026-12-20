import { getMyConversation } from '@ensemus/application/assistant-conversations';
import { getMyAssistant, listMyConversations } from '@ensemus/application/personal-assistant';
import Link from 'next/link';
import { AskForm } from '@/components/assistant/ask-form';
import { ConversationRows } from '@/components/assistant/conversation-rows';
import { DraftCard } from '@/components/assistant/draft-card';
import { AssistantNotReady } from '@/components/assistant/unavailable';
import { getText } from '@/server/language';
import { requireTenant } from '@/server/tenant';

const RECENT = 3;

/**
 * Your own assistant on Home (ADR-079): one box to ask in, and whatever it wrote that waits for you, ready to
 * approve where you already are. On a Home nobody has arranged, a company that has not set assistants up sees
 * nothing of it, so what waits for a decision stays first; someone who put the block there is told why.
 */
export async function AssistantHome({
  organizationId,
  chosen,
}: {
  organizationId: string;
  chosen: boolean;
}) {
  const t = await getText();
  const { context, database } = await requireTenant(organizationId);
  const base = `/o/${organizationId}`;
  const assistant = await getMyAssistant(database, context);
  const recent = await listMyConversations(database, context, 20);
  const waiting = recent.find((each) => each.waiting === 'me');
  const open = waiting ? await getMyConversation(database, context, waiting.workUnitId) : null;
  const draft = open?.turns
    .flatMap((turn) => turn.actions)
    .find(
      (action) =>
        action.status === 'awaiting_approval' &&
        action.approvalStatus === 'pending' &&
        action.approverMembershipId === context.membershipId,
    );
  const rows = recent.filter((each) => !draft || each !== waiting).slice(0, RECENT);
  if (assistant.unavailable && !chosen && recent.length === 0) return null;
  return (
    <section className="grid gap-4" aria-labelledby="my-assistant-heading">
      <h2 id="my-assistant-heading" className="m-0">
        {assistant.name ?? t('My assistant')}
      </h2>
      {waiting && draft && (
        <div className="grid gap-2">
          <Link href={`${base}/assistant/${waiting.workUnitId}`}>{waiting.title}</Link>
          <DraftCard
            t={t}
            organizationId={organizationId}
            workUnitId={waiting.workUnitId}
            action={draft}
            me={context.membershipId}
            mine
          />
        </div>
      )}
      {assistant.unavailable ? (
        <AssistantNotReady t={t} base={base} role={context.role} why={assistant.unavailable} />
      ) : (
        <AskForm t={t} organizationId={organizationId} from="home" voice={assistant.voiceTyping} />
      )}
      {rows.length > 0 && (
        <>
          <ConversationRows
            t={t}
            href={(workUnitId) => `${base}/assistant/${workUnitId}`}
            conversations={rows}
          />
          <p className="queue-more">
            <Link href={`${base}/assistant`}>{t('All conversations')}</Link>
          </p>
        </>
      )}
    </section>
  );
}
