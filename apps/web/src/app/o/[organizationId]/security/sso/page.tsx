import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { listSsoConnections, listScimTokens } from '@ensemus/application/sso';
import { getSecurityPolicy } from '@ensemus/application/security-policy';
import { canProduct } from '@ensemus/domain/product-policy';
import { BackLink, PageHead, formatDateTime } from '@/components/ui';
import { ClientWords } from '@/components/client-words';
import { SubmitButton } from '@/components/submit-button';
import { TokenForm } from '@/components/security-sso/token-form';
import {
  createSsoConnectionAction,
  issueScimTokenAction,
  updateSsoConnectionAction,
  replaceSsoMetadataAction,
  revokeScimTokenAction,
} from '@/server/sso-actions';
import { updateSecurityPolicyAction } from '@/server/security-actions';
import { requireTenant, orNotFound } from '@/server/tenant';
import { phrases } from '@/lib/text';
import { getText, titled } from '@/server/language';
import { getRuntime } from '@/server/runtime';
export const generateMetadata = titled('Company sign-in');
const errors: Record<string, string> = phrases({
  METADATA:
    'This metadata could not be used. Paste the complete SAML metadata file from your sign-in service, with a current signing certificate and a secure (https) sign-in address.',
  MFA_REQUIRED: 'Confirm your identity before changing company sign-in.',
  SSO_DOMAIN_NOT_VERIFIED:
    'Before this can be turned on, whoever set up Ensemus for your company needs to check your domain and sign-in service.',
  VERSION_CONFLICT: 'These settings changed. Refresh the page before saving again.',
  INVALID_INPUT: 'Check the company sign-in fields and try again.',
  UNAVAILABLE: 'Company sign-in could not be updated. Refresh the page before trying again.',
});
export default async function SsoSettings({
  params,
  searchParams,
}: {
  params: Promise<{ organizationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const t = await getText();
  const { organizationId } = await params,
    { database, context } = await requireTenant(organizationId),
    query = await searchParams;
  const connections = await orNotFound(listSsoConnections(database, context)),
    tokens = await listScimTokens(database, context),
    policy = await getSecurityPolicy(database, context),
    runtime = getRuntime();
  const rows = await Promise.all(
    connections.map(async (connection) => {
      const status = await runtime.sso.status(connection.providerId);
      return {
        ...connection,
        ready: connection.domainState === 'verified' && status.ready,
        configurationSha256: status.configurationSha256,
      };
    }),
  );
  const notice =
    query.notice === 'created'
      ? t(
          'Connection saved. Next, whoever set up Ensemus for your company checks the domain and sign-in service, and then you can turn it on.',
        )
      : query.notice === 'metadata'
        ? t(
            'Metadata saved, and the connection is turned off. Changed settings need checking again by whoever set up Ensemus for your company.',
          )
        : query.notice === 'revoked'
          ? t('Provisioning token revoked.')
          : query.notice === 'saved'
            ? t('Company sign-in settings saved.')
            : null;
  const origin = new URL(runtime.config.publicUrl).origin;
  return (
    <>
      <BackLink href={`/o/${organizationId}/security`}>{t('Back to security')}</BackLink>
      <PageHead
        title={t('Company sign-in')}
        description={t(
          'Let people sign in through your company’s own sign-in service (an identity provider, using SAML), and take away their access when they leave.',
        )}
      />
      {query.error && (
        <p className="notice error" role="alert">
          {t(errors[query.error] ?? errors.UNAVAILABLE ?? '')}
        </p>
      )}
      {notice && (
        <p className="notice good" role="status">
          {notice}
        </p>
      )}
      <div className="stack">
        <Card asChild>
          <section className="card" aria-labelledby="sso-requirement">
            <h2 id="sso-requirement">{t('Who must use company sign-in')}</h2>
            <p>
              {t(
                'Owners always keep a password or authenticator app as a way back in. If no sign-in service is turned on, people can still sign in as before.',
              )}
            </p>
            {canProduct(context.role, 'security_policy.manage') ? (
              <form
                className="fields gap-above"
                action={updateSecurityPolicyAction.bind(null, organizationId)}
              >
                <input type="hidden" name="version" value={policy.version} />
                <input
                  type="hidden"
                  name="mfaForAdministration"
                  value={policy.mfaForAdministration ? 'on' : ''}
                />
                <input type="hidden" name="mfaMaxAgeSeconds" value={policy.mfaMaxAgeSeconds} />
                <Label>
                  {t('Company sign-in requirement')}
                  <NativeSelect name="ssoEnforcement" defaultValue={policy.ssoEnforcement}>
                    <option value="optional">{t('Optional')}</option>
                    <option value="required">{t('Required for members and administrators')}</option>
                  </NativeSelect>
                </Label>
                <div>
                  <SubmitButton working={t('Saving')}>{t('Save sign-in requirement')}</SubmitButton>
                </div>
              </form>
            ) : (
              <p className="muted gap-above-small">
                {policy.ssoEnforcement === 'required'
                  ? t('A company owner can change this requirement. It is currently required.')
                  : t('A company owner can change this requirement. It is currently optional.')}
              </p>
            )}
          </section>
        </Card>
        {rows.map((connection) => (
          <Card asChild>
            <section
              key={connection.id}
              className="card stack"
              aria-labelledby={`connection-${connection.id}`}
            >
              <div className="spread">
                <div>
                  <h2 id={`connection-${connection.id}`}>{connection.displayName}</h2>
                  <p className="muted">{connection.domain}</p>
                </div>
                <span
                  className={`badge ${connection.ready && connection.state === 'active' ? 'done' : 'attention'}`}
                >
                  {!connection.ready
                    ? t('Waiting for a domain check')
                    : connection.state === 'active'
                      ? t('Active')
                      : t('Ready to activate')}
                </span>
              </div>
              {!connection.ready && (
                <p>
                  {t(
                    'Whoever set up Ensemus for your company checks this domain and the current sign-in service. Until then, the connection can’t be turned on. Domains can’t be claimed or verified on this page.',
                  )}
                </p>
              )}
              <details>
                <summary>{t('Provider setup details')}</summary>
                <p className="muted gap-above-small">
                  {t('What your sign-in service asks for when you add Ensemus to it.')}
                </p>
                <div className="field-group gap-above">
                  <Label>
                    {t('Service provider entity ID')}
                    <Input
                      readOnly
                      value={
                        new URL(
                          `/api/auth/sso/saml2/sp/metadata?providerId=${connection.providerId}`,
                          origin,
                        ).href
                      }
                    />
                  </Label>
                  <Label>
                    {t('Assertion consumer address')}
                    <Input
                      readOnly
                      value={
                        new URL(`/api/auth/sso/saml2/sp/acs/${connection.providerId}`, origin).href
                      }
                    />
                  </Label>
                  <Label>
                    {t('Connection reference')}
                    <Input readOnly value={connection.providerId} />
                  </Label>
                  {connection.configurationSha256 && (
                    <Label>
                      {t('Configuration fingerprint, for the domain check')}
                      <Input readOnly value={connection.configurationSha256} />
                    </Label>
                  )}
                  <p className="link-line">
                    <a href={`/api/auth/sso/saml2/sp/metadata?providerId=${connection.providerId}`}>
                      {t('Open service provider metadata')}
                    </a>
                  </p>
                </div>
              </details>
              <form
                className="fields"
                action={updateSsoConnectionAction.bind(null, organizationId, connection.id)}
              >
                <input type="hidden" name="version" value={connection.version} />
                <Label>
                  {t('Connection name')}
                  <Input
                    name="displayName"
                    required
                    maxLength={120}
                    defaultValue={connection.displayName}
                  />
                </Label>
                <Label>
                  {t('Connection status')}
                  <NativeSelect
                    name="state"
                    defaultValue={
                      connection.state === 'active' && connection.ready ? 'active' : 'disabled'
                    }
                  >
                    <option value="disabled">{t('Disabled')}</option>
                    <option value="active" disabled={!connection.ready}>
                      {t('Active')}
                    </option>
                  </NativeSelect>
                </Label>
                <Label className="choice">
                  <input type="checkbox" name="autoJoin" defaultChecked={connection.autoJoin} />
                  <strong>{t('Let people in this verified domain join as members')}</strong>
                  <small>
                    {t(
                      'New people join as members. The sign-in service can’t make anyone an administrator or owner, and people who were removed can’t rejoin by signing in.',
                    )}
                  </small>
                </Label>
                <div>
                  <SubmitButton working={t('Saving')}>{t('Save connection')}</SubmitButton>
                </div>
              </form>
              <details>
                <summary>{t('Replace provider metadata')}</summary>
                <p className="gap-above-small">
                  {t(
                    'This turns the connection off before changing its settings. Changed settings need checking again by whoever set up Ensemus for your company.',
                  )}
                </p>
                <form
                  className="fields gap-above"
                  action={replaceSsoMetadataAction.bind(null, organizationId, connection.id)}
                >
                  <input type="hidden" name="version" value={connection.version} />
                  <Label>
                    {t('New identity provider metadata (XML)')}
                    <Textarea
                      name="metadata"
                      rows={7}
                      maxLength={200000}
                      required
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </Label>
                  <div>
                    <SubmitButton className="secondary" working={t('Saving metadata')}>
                      {t('Disable and replace metadata')}
                    </SubmitButton>
                  </div>
                </form>
              </details>
              <div className="divided stack">
                <h3>{t('Remove access through your sign-in service')}</h3>
                <p>
                  {t(
                    'Provisioning (SCIM) lets your sign-in service list people and turn their access off or back on. It can’t create people or change roles or groups.',
                  )}
                </p>
                <Label>
                  {t('Provisioning base address')}
                  <Input readOnly value={new URL('/api/scim/v2', origin).href} />
                </Label>
                {connection.ready && connection.state === 'active' ? (
                  <ClientWords t={t} areas={['sso-token']}>
                    <TokenForm
                      issueAction={issueScimTokenAction.bind(null, organizationId, connection.id)}
                    />
                  </ClientWords>
                ) : (
                  <p className="muted">
                    {t('Activate the reviewed connection before creating a provisioning token.')}
                  </p>
                )}
                <ul className="list">
                  {tokens
                    .filter((token) => token.connectionId === connection.id)
                    .map((token) => (
                      <li key={token.id}>
                        <div className="spread">
                          <div>
                            {t.parts('Token created {date}', {
                              date: formatDateTime(token.createdAt, t.language),
                            })}{' '}
                            · {token.state === 'active' ? t('Active') : t('Revoked')}
                            {token.lastUsedAt && (
                              <span className="muted">
                                {' '}
                                ·{' '}
                                {t.parts('Last used {date}', {
                                  date: formatDateTime(token.lastUsedAt, t.language),
                                })}
                              </span>
                            )}
                          </div>
                          {token.state === 'active' && (
                            <form
                              action={revokeScimTokenAction.bind(null, organizationId, token.id)}
                            >
                              <SubmitButton className="danger" working={t('Revoking')}>
                                {t('Revoke token')}
                              </SubmitButton>
                            </form>
                          )}
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </section>
          </Card>
        ))}
        <Card asChild>
          <section className="card" aria-labelledby="sso-add">
            <h2 id="sso-add">{t('Add an identity provider')}</h2>
            <p>
              {t(
                'Paste the SAML metadata file your sign-in service gives you. Ensemus doesn’t download it or contact any server you name.',
              )}
            </p>
            <form
              className="fields gap-above"
              action={createSsoConnectionAction.bind(null, organizationId)}
            >
              <Label>
                {t('Connection name')}
                <Input
                  name="displayName"
                  maxLength={120}
                  required
                  placeholder={t('Company sign-in')}
                />
              </Label>
              <Label>
                {t('Company email domain')}
                <Input
                  name="domain"
                  required
                  maxLength={253}
                  autoCapitalize="none"
                  placeholder="example.com"
                />
              </Label>
              <Label>
                {t('Identity provider metadata (XML)')}
                <Textarea
                  name="metadata"
                  rows={7}
                  maxLength={200000}
                  required
                  autoComplete="off"
                  spellCheck={false}
                />
              </Label>
              <p className="muted">
                {t(
                  'Before it can be turned on, whoever set up Ensemus for your company checks that you own the domain and that the sign-in service is current.',
                )}
              </p>
              <div>
                <SubmitButton working={t('Saving connection')}>
                  {t('Save connection for review')}
                </SubmitButton>
              </div>
            </form>
          </section>
        </Card>
      </div>
    </>
  );
}
