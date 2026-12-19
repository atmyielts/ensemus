// RC2 finding 7 without a database: 0842 changes 0580's three functions by one condition each, and the
// worker that makes attestations states the organization. tests/integration/saas-checkout.test.ts runs it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { repoRoot } from '../helpers/stack';

const read = (path: string) => readFileSync(join(repoRoot, path), 'utf8');
const before = read('packages/database/migrations/0580_hosted_checkout.sql');
const after = read('packages/database/migrations/0842_checkout_billing_organization_security.sql');

const body = (sql: string, name: string) => {
  const start = sql.search(new RegExp(`CREATE (?:OR REPLACE )?FUNCTION billing\\.${name}\\(`));
  expect(start, name).toBeGreaterThan(-1);
  return sql.slice(start, sql.indexOf('END $$;', start));
};
/** What a function checks, with the words 0842 may change taken out and the spacing evened. */
const rest = (text: string) =>
  text
    .replace(/CREATE (?:OR REPLACE )?FUNCTION/, '')
    .replace(/app\.tier_session_user\(\)/g, 'session_user')
    .replace(/--[^\n]*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

describe('a payment callback is tied to the billing organization in the database', () => {
  it('is flagged, and checks it when an attestation is made, spent or used for a statement', () => {
    expect(after.split(/\r?\n/)[0]).toBe('-- FLAGGED FOR HUMAN SECURITY REVIEW');
    expect(body(after, 'attest_checkout_callback')).toContain(
      'NOT billing.is_billing_organization(org_id)',
    );
    for (const name of ['apply_checkout_change', 'checkout_payme_statement'])
      expect(body(after, name)).toContain('NOT billing.is_billing_organization(a.organization_id)');
  });

  it('keeps every other check the three functions had', () => {
    expect(
      rest(body(after, 'attest_checkout_callback')).replace(
        ' OR NOT billing.is_billing_organization(org_id)',
        '',
      ),
    ).toBe(rest(body(before, 'attest_checkout_callback')));
    expect(
      rest(body(after, 'checkout_payme_statement')).replace(
        ' OR NOT billing.is_billing_organization(a.organization_id)',
        '',
      ),
    ).toBe(rest(body(before, 'checkout_payme_statement')));
    expect(
      rest(body(after, 'apply_checkout_change')).replace(
        "IF (a.source = 'lookup' AND a.organization_id IS DISTINCT FROM org_id) OR (a.source = 'callback' AND NOT billing.is_billing_organization(a.organization_id)) OR a.source NOT IN ('lookup', 'callback') THEN",
        "IF a.source = 'lookup' AND a.organization_id IS DISTINCT FROM org_id THEN",
      ),
    ).toBe(rest(body(before, 'apply_checkout_change')));
  });

  it('lets only the login that makes attestations say which organization it is', () => {
    expect(after.match(/GRANT [^;]+;/g)).toEqual([
      'GRANT EXECUTE ON FUNCTION billing.bind_checkout_billing_organization(uuid) TO ensemus_secrets;',
    ]);
    expect(read('workers/workflow/src/connector-worker.ts')).toContain(
      'await bindCheckoutBillingOrganization(secretsDb.db, saas.billingOrganizationId);',
    );
  });
});
