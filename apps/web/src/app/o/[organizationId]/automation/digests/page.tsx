import { listMyAlertChannels } from '@ensemus/application/alert-channels';
import { listMyDigests } from '@ensemus/application/digests';
import { SubmitButton } from '@/components/submit-button';
import { BackLink, ErrorNotice, formatDateTime, PageHead } from '@/components/ui';
import { Label } from '@/components/ui/label';
import { removeDigestAction, saveDigestAction } from '@/server/digest-actions';
import { orNotFound, requireTenant } from '@/server/tenant';

export const metadata = { title: 'Your digests | Ensemus' };

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ZONES = [
  'Asia/Tashkent',
  'Asia/Samarkand',
  'Europe/Moscow',
  'Asia/Almaty',
  'Europe/London',
  'UTC',
];

export default async function DigestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { organizationId } = await params;
  const query = await searchParams;
  const { context, database } = await requireTenant(organizationId);
  const digests = await orNotFound(listMyDigests(database, context));
  const chats = (await listMyAlertChannels(database, context)).filter(
    (channel) => channel.kind === 'telegram' && channel.status === 'active',
  );
  const channels: Array<{ value: 'email' | 'telegram'; label: string }> = [
    { value: 'email', label: 'By email' },
    ...(chats.length > 0 ? [{ value: 'telegram' as const, label: 'On Telegram' }] : []),
  ];
  return (
    <>
      <BackLink href={`/o/${organizationId}/automation`}>Automation</BackLink>
      <PageHead
        title="Your digests"
        description="A summary of what waits for you, at the hour you choose. On Telegram it says only how many things wait, never what they are; by email it links to your inbox."
      />
      <ErrorNotice code={query.error} />
      {query.notice && (
        <p className="notice good" role="status">
          Saved.
        </p>
      )}
      <div className="stack">
        {channels.map(({ value, label }) => {
          const current = digests.find((d) => d.channel === value);
          return (
            <section key={value} className="card fields" aria-labelledby={`digest-${value}`}>
              <h2 id={`digest-${value}`}>{label}</h2>
              {current ? (
                <p className="muted">
                  {current.frequency === 'daily'
                    ? 'Every day'
                    : `Every ${DAYS[(current.weekday ?? 1) - 1]}`}{' '}
                  at {current.localHour}:00 ({current.timeZone}). Next:{' '}
                  {formatDateTime(current.nextDueAt)}.
                </p>
              ) : (
                <p className="muted">Off.</p>
              )}
              <form action={saveDigestAction.bind(null, organizationId)} className="fields">
                <input type="hidden" name="channel" value={value} />
                {value === 'telegram' && (
                  <>
                    <Label htmlFor="digest-chat">Chat</Label>
                    <select
                      id="digest-chat"
                      name="alertChannelId"
                      defaultValue={current?.alertChannelId ?? chats[0]?.id}
                    >
                      {chats.map((chat) => (
                        <option key={chat.id} value={chat.id}>
                          {chat.label}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <Label htmlFor={`digest-frequency-${value}`}>How often</Label>
                <select
                  id={`digest-frequency-${value}`}
                  name="frequency"
                  defaultValue={current?.frequency ?? 'daily'}
                >
                  <option value="daily">Every day</option>
                  <option value="weekly">Once a week</option>
                </select>
                <Label htmlFor={`digest-weekday-${value}`}>Day, for once a week</Label>
                <select
                  id={`digest-weekday-${value}`}
                  name="weekday"
                  defaultValue={String(current?.weekday ?? 1)}
                >
                  {DAYS.map((day, i) => (
                    <option key={day} value={i + 1}>
                      {day}
                    </option>
                  ))}
                </select>
                <Label htmlFor={`digest-hour-${value}`}>Hour</Label>
                <select
                  id={`digest-hour-${value}`}
                  name="hour"
                  defaultValue={String(current?.localHour ?? 8)}
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {h}:00
                    </option>
                  ))}
                </select>
                <Label htmlFor={`digest-zone-${value}`}>Time zone</Label>
                <select
                  id={`digest-zone-${value}`}
                  name="timeZone"
                  defaultValue={current?.timeZone ?? 'Asia/Tashkent'}
                >
                  {ZONES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                <div>
                  <SubmitButton working="Saving">{current ? 'Save' : 'Turn on'}</SubmitButton>
                </div>
              </form>
              {current && (
                <form action={removeDigestAction.bind(null, organizationId)}>
                  <input type="hidden" name="channel" value={value} />
                  <SubmitButton className="secondary" working="Turning off">
                    Turn off
                  </SubmitButton>
                </form>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
