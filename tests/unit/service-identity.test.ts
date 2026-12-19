// RC2 finding 3 without a database: 0844 makes a service a worker's login, everywhere the older rules ask.
// tests/integration/service-identity.test.ts runs it against the real logins.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { repoRoot } from '../helpers/stack';

const read = (path: string) => readFileSync(join(repoRoot, path), 'utf8');
const migrations = 'packages/database/migrations';
const sql = read(`${migrations}/0844_service_identity_security.sql`);
const code = (text: string) => text.replace(/--[^\n]*/g, '');

describe('who may act as a service', () => {
  it('is a worker login or the eraser, and never the web tier', () => {
    expect(sql.split(/\r?\n/)[0]).toBe('-- FLAGGED FOR HUMAN SECURITY REVIEW');
    const body = /FUNCTION knowledge\.is_service_actor\(\)[\s\S]*?\$\$([\s\S]*?)\$\$/.exec(
      sql,
    )?.[1];
    const logins = /session_user IN \(([^)]*)\)/.exec(body ?? '')?.[1];
    expect(logins?.split(',').map((login) => login.replace(/'/g, ''))).toEqual([
      'ensemus_worker',
      'ensemus_connector',
      'ensemus_knowledge',
      'ensemus_agent',
      'ensemus_eraser',
    ]);
    expect(body).toContain("app.current_actor_type() = 'service'");
    expect(body).toContain('app.current_membership_id() IS NULL');
  });

  it('is asked only to allow something, so asking for more can never open a rule', () => {
    const files = readdirSync(join(repoRoot, migrations)).filter((file) => file.endsWith('.sql'));
    for (const file of files) {
      const text = code(read(`${migrations}/${file}`)).replace(/\s+/g, ' ');
      // `IF is_service_actor() ... THEN RAISE` would refuse a service, and so would now let the web tier by.
      expect(text, file).not.toMatch(/IF knowledge\.is_service_actor\(\) THEN RAISE/i);
      expect(text, file).not.toMatch(/OR knowledge\.is_service_actor\(\) THEN RAISE/i);
    }
  });

  it('erases only under the platform worker’s login', () => {
    for (const name of ['deferred_erasure_clear', 'erasure_object_intent']) {
      const body = sql.slice(sql.indexOf(`FUNCTION lifecycle.${name}(`));
      expect(body.slice(0, 500), name).toMatch(/session_user(?:<>|=)'ensemus_worker'/);
    }
    expect(code(sql)).not.toContain('is_web_login');
    expect(read('workers/workflow/src/ops-erase.ts')).toContain(
      "await assertLoginRole(app.db, 'ensemus_worker')",
    );
  });

  it('leaves the web tier no service work that reads what people wrote', () => {
    const provisioning = read('packages/application/src/product/sso.ts');
    expect(provisioning).not.toMatch(/closeReviewsForLostAccess\(/);
    expect(read('packages/workflows/src/activities.ts')).toContain(
      'closeReviewsOfDepartedMembers(database, ctx)',
    );
  });
});
