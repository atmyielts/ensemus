import type {
  DomainGrantAudience,
  DomainGrantSetting,
} from '@ensemus/application/knowledge/domain-grants';
import { ConfirmForm } from '@/components/confirm-form';
import { Card } from '@/components/ui/card';
import { ActionLink, Empty } from '@/components/ui';
import { updateDomainSharingAction } from '@/server/security-actions';

const list = new Intl.ListFormat('en-GB', { type: 'conjunction' });

/**
 * Whether "everyone at the company" in Google Drive or Microsoft 365 means everyone here. It names the
 * people before it is turned on, because turning it on is what lets them read.
 */
export function DomainSharing({
  organizationId,
  setting,
  audience,
}: {
  organizationId: string;
  setting: DomainGrantSetting;
  audience: DomainGrantAudience;
}) {
  const { domains, people } = audience;
  const addresses = list.format(domains.map((domain) => `@${domain}`));
  const count = people.length === 1 ? '1 person' : `${people.length} people`;
  return (
    <Card asChild>
      <section className="card" aria-labelledby="domain-sharing">
        <div className="spread">
          <h2 id="domain-sharing">Files shared with your whole company</h2>
          <span className={`badge ${setting.enabled ? 'done' : ''}`}>
            {setting.enabled ? 'On' : 'Off'}
          </span>
        </div>
        <p className="gap-above-small">
          In Google Drive or Microsoft 365, a file can be shared with everyone at your company’s web
          address.{' '}
          {setting.enabled
            ? 'Here, such a file can be found and read by the people below.'
            : 'Here, such a file reaches nobody by itself until you turn this on.'}{' '}
          Only files marked Public or Internal are included, never Confidential or Restricted ones,
          and never files open to anyone with a link.
        </p>
        {domains.length === 0 ? (
          <div className="gap-above">
            <Empty
              title="Confirm your company’s web address first"
              action={
                <ActionLink variant="secondary" href={`/o/${organizationId}/security/sso`}>
                  Set up company sign-in
                </ActionLink>
              }
            >
              {setting.enabled ? 'This is on, but it reaches nobody. ' : ''}Ensemus needs to know
              which email addresses belong to your company. That is confirmed as part of company
              sign-in.
            </Empty>
          </div>
        ) : (
          <details className="gap-above">
            <summary>
              {setting.enabled
                ? 'Who can read these files'
                : 'Who would be able to read these files'}
              : {count}
            </summary>
            <p className="muted gap-above-small">
              Everyone here with a confirmed email address at {addresses}. Anyone who joins later
              with such an address is included too.
            </p>
            {people.length === 0 ? (
              <p>Nobody here has a confirmed address there yet.</p>
            ) : (
              <ul>
                {people.map((person) => (
                  <li key={person.membershipId}>{person.name}</li>
                ))}
              </ul>
            )}
          </details>
        )}
        {(setting.enabled || domains.length > 0) && (
          <div className="gap-above">
            <ConfirmForm
              action={updateDomainSharingAction.bind(null, organizationId)}
              summary={setting.enabled ? 'Turn this off' : 'Turn this on'}
              summaryLabel={
                setting.enabled
                  ? 'Turn off files shared with your whole company'
                  : 'Turn on files shared with your whole company'
              }
              consequence={
                setting.enabled
                  ? 'I understand these files stop being readable here for anyone who was not given them in another way.'
                  : `I understand that ${count} with an address at ${addresses}, and anyone who joins with one later, will be able to read these files here.`
              }
              confirmLabel={setting.enabled ? 'Turn off' : 'Turn on'}
              fields={
                <>
                  <input type="hidden" name="version" value={setting.version} />
                  <input type="hidden" name="enabled" value={setting.enabled ? 'off' : 'on'} />
                </>
              }
            />
          </div>
        )}
      </section>
    </Card>
  );
}
