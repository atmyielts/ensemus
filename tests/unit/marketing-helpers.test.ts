// The pure helpers behind the public marketing pages and the launch features (docs/guides/marketing-site.md).
import { describe, expect, it } from 'vitest';
import { MARKETING_COPY } from '../../apps/web/src/lib/marketing/copy';
import {
  contactMailto,
  DEMO_SAMPLE_WORK,
  demoOrganizationName,
  firstDayProgress,
  firstDaySteps,
  isDemoOrganization,
  MARKETING_CONTACT_EMAIL,
  marketingLocale,
  PAYMENT_PROVIDERS,
} from '../../apps/web/src/lib/marketing/helpers';

const request = {
  name: ' Aziza ',
  company: 'Acme',
  email: 'a@example.com',
  topic: 'demo' as const,
  message: 'Hello & welcome?',
};

describe('marketingLocale', () => {
  it('falls back to English for anything not yet translated', () => {
    expect(marketingLocale('en-GB')).toBe('en');
    expect(marketingLocale('uz')).toBe('en');
    expect(marketingLocale(undefined)).toBe('en');
  });
});

describe('contactMailto', () => {
  it('returns null until a real address is published', () => {
    expect(contactMailto('', request)).toBeNull();
    expect(contactMailto('not an address', request)).toBeNull();
    expect(contactMailto(MARKETING_CONTACT_EMAIL, request)).toBeNull();
  });
  it('encodes the subject and body so nothing breaks out of the link', () => {
    const link = contactMailto('hello@example.com', request);
    expect(link).toMatch(/^mailto:hello@example\.com\?subject=/);
    const url = new URL(link!);
    expect(url.searchParams.get('subject')).toBe('Demo request from Acme');
    expect(url.searchParams.get('body')).toContain('Name: Aziza');
    expect(url.searchParams.get('body')).toContain('Hello & welcome?');
  });
});

describe('demo organization', () => {
  it('is named as sample data, and recognised by that name', () => {
    const name = demoOrganizationName(new Date('2026-12-18T10:00:00Z'));
    expect(name).toBe('Demo company (sample data) 2026-12-18');
    expect(isDemoOrganization(name)).toBe(true);
    expect(isDemoOrganization('Acme')).toBe(false);
    expect(name.length).toBeLessThanOrEqual(120);
  });
  it('labels every sample work item', () => {
    for (const work of DEMO_SAMPLE_WORK) {
      expect(work.title.startsWith('Sample: ')).toBe(true);
      expect(work.objective).toContain('Sample data');
    }
  });
});

describe('firstDaySteps', () => {
  it('marks a step done only when a record proves it', () => {
    const steps = firstDaySteps({ members: 1, openInvitations: 0, work: 0 });
    expect(steps.map((step) => step.state)).toEqual(['todo', 'todo', 'check', 'check']);
    expect(firstDayProgress(steps)).toEqual({ done: 0, total: 4 });
  });
  it('counts an open invitation or a second member as inviting people', () => {
    expect(firstDaySteps({ members: 1, openInvitations: 1 })[0]?.state).toBe('done');
    expect(firstDaySteps({ members: 2 })[0]?.state).toBe('done');
    expect(firstDayProgress(firstDaySteps({ members: 3, work: 2 })).done).toBe(2);
  });
  it('asks the person to check when nothing is known', () => {
    expect(firstDaySteps({}).every((step) => step.state === 'check')).toBe(true);
  });
});

describe('honesty of the public copy', () => {
  const all = JSON.stringify(MARKETING_COPY);
  it('publishes no prices, numbers of customers or certifications', () => {
    expect(all).not.toMatch(/[$€£]\s?\d|\d+\s?(UZS|so[‘']?m|USD)\b/i);
    expect(all).not.toMatch(/SOC ?2|ISO ?27001|HIPAA|99\.9|uptime guarantee/i);
    expect(all).not.toMatch(/solo founder/i);
  });
  it('marks every plan price as to be announced', () => {
    expect(MARKETING_COPY.en.pricing.priceTba).toMatch(/to be announced/i);
  });
  it('says payments are not live, and connects no provider', () => {
    expect(MARKETING_COPY.en.payments.notLive).toMatch(/not live/i);
    expect(PAYMENT_PROVIDERS.every((provider) => provider.live === false)).toBe(true);
  });
  it('marks the legal pages as drafts', () => {
    expect(MARKETING_COPY.en.legalDraft).toMatch(/lawyer review/i);
  });
});
