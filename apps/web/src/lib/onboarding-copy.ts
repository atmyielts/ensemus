import type { OnboardingStepKey, OnboardingStepState } from '@ensemus/domain/onboarding';
import { phrases } from './text';
export const SETUP_COPY: Record<
  OnboardingStepKey,
  {
    title: string;
    description: string;
    path: string;
    link: string;
    /** What the skip button says: what it leaves for later. */
    skip?: string;
    /** Why the step cannot be done on this installation, and who can change that. */
    unavailable?: string;
  }
> = phrases({
  responsibility_statement: {
    title: 'Data and model responsibilities',
    description:
      'Read how your company controls access, approved destinations and model use before adding sensitive data.',
    path: '/settings',
    link: 'Company settings',
  },
  data_region: {
    title: 'Where company data must stay (optional)',
    description:
      'An owner can require your home region for all information, or only for the more private kinds. AI models outside that region are then refused. The page also shows where files, backups and everything else are kept.',
    path: '/deployment',
    link: 'Where your data is kept',
    skip: 'Skip where data must stay for now',
    unavailable:
      'No home region has been confirmed for this Ensemus, so you cannot require one yet. Ask whoever runs Ensemus for you where your data is kept. They can confirm the region.',
  },
  data_retention: {
    title: 'How long records are kept (optional)',
    description:
      'Until you set a rule, everything is kept. If your company has agreed how long to keep something, set that here. Nothing under a legal hold is removed.',
    path: '/account/retention',
    link: 'Data retention',
    skip: 'Skip how long records are kept for now',
  },
  invite_team: {
    title: 'Invite your team',
    description: 'A second active person or a current invitation is recorded.',
    path: '/people',
    link: 'People and invitations',
  },
  company_structure: {
    title: 'Set up your company structure',
    description: 'At least one team or a project you can read is recorded.',
    path: '/people',
    link: 'People and teams',
  },
  first_knowledge_source: {
    title: 'Add a trusted source (optional)',
    description:
      'A source has been added. Indexing, freshness and provider authorization are checked on its own page.',
    path: '/knowledge',
    link: 'Company knowledge',
    skip: 'Skip a knowledge source for now',
  },
  model_provider: {
    title: 'Add a model profile (optional)',
    description:
      'An active profile is configured. That does not prove provider connectivity, model quality or live qualification.',
    path: '/settings/models',
    link: 'Model profiles',
    skip: 'Skip model setup for now',
  },
  second_factor: {
    title: 'Protect your account',
    description:
      'Your current account has a second factor enrolled. Setup adds no new MFA prompt to ordinary work.',
    path: '/security/two-factor',
    link: 'Set up a second factor',
  },
  first_simulation: {
    title: 'Rehearse the first workflow',
    description:
      'Run the actual bundled client status update as a pure rehearsal. It shows possible steps, approvals and sends without performing them.',
    path: '/studio',
    link: 'Open Studio',
  },
  first_work_unit: {
    title: 'Create your first Work',
    description:
      'At least one Work item is currently readable. Creating it does not start an assistant or send a message.',
    path: '/compose',
    link: 'Describe an outcome',
  },
});
export function setupStateLabel(state: OnboardingStepState) {
  return phrases({
    done: 'Recorded',
    skipped: 'Skipped for now',
    to_do: 'To do',
    unavailable: 'Not available here',
  })[state];
}
