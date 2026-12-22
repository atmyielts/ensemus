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
    description: 'Invite at least one colleague, so work can be shared and checked.',
    path: '/people',
    link: 'People and invitations',
  },
  company_structure: {
    title: 'Set up your company structure',
    description: 'Add a team or a project, so work has somewhere to belong.',
    path: '/people',
    link: 'People and teams',
  },
  first_knowledge_source: {
    title: 'Add your company’s documents (optional)',
    description:
      'Add a document your team uses, such as a price list or a contract. Answers and drafts can rest on it once its own page says it is ready.',
    path: '/knowledge',
    link: 'Company knowledge',
    skip: 'Skip a knowledge source for now',
  },
  model_provider: {
    title: 'Connect an AI model (optional)',
    description:
      'Assistants and answers need an AI model. You can connect one now or later. Adding one does not prove that it works: its own page shows that.',
    path: '/settings/models',
    link: 'Open AI models',
    skip: 'Skip model setup for now',
  },
  second_factor: {
    title: 'Protect your account',
    description:
      'Add a second sign-in step, such as a code from your phone. It protects your account if a password leaks.',
    path: '/security/two-factor',
    link: 'Add a second sign-in step',
  },
  first_simulation: {
    title: 'Try a practice run',
    description:
      'See how a client update goes from start to finish: the steps, the approvals and what would be sent. Nothing is sent.',
    path: '/studio',
    link: 'Open Studio',
  },
  first_work_unit: {
    title: 'Add your first piece of work',
    description: 'Write down one thing your team needs to do, and choose who does it.',
    path: '/work/new',
    link: 'New work',
  },
});
export function setupStateLabel(state: OnboardingStepState) {
  return phrases({
    done: 'Done',
    skipped: 'Skipped for now',
    to_do: 'To do',
    unavailable: 'Not available here',
  })[state];
}
