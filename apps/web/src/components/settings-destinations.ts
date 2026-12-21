// The pages of the Administration index, in the order shown. Apart from the menu so that its words are asked for where
// the index is drawn, and are not handed to the browser with the menu of every page (ADR-075).
import type { Capability } from '@ensemus/domain/policy';
import type { ProductCapability } from '@ensemus/domain/product-policy';
import type { HiddenArea } from '../lib/feature-off';
import { phrases } from '../lib/text';
import type { NavigationIcon } from './navigation-model';

export type SettingsGroup = 'people' | 'assistants' | 'tools' | 'company';

/** What each part of Administration is for, in the order shown (ADR-080). */
export const SETTINGS_GROUPS: ReadonlyArray<{ key: SettingsGroup; title: string; text: string }> =
  phrases([
    {
      key: 'people',
      title: 'People and sign-in',
      text: 'Who works here, what they may do and how they sign in.',
    },
    {
      key: 'assistants',
      title: 'Assistants and AI',
      text: 'Everyone’s assistant, the AI model behind it, what it may spend and its limits.',
    },
    {
      key: 'tools',
      title: 'Other tools and companies',
      text: 'Email, calendars and other services your company works with.',
    },
    {
      key: 'company',
      title: 'Your company and its data',
      text: 'First setup, where data is kept, and taking a copy of it.',
    },
  ]);

export type SettingsDestination = {
  path: string;
  group: SettingsGroup;
  label: string;
  description: string;
  icon: NavigationIcon;
  any: readonly Capability[];
  productAny?: readonly ProductCapability[];
  area?: HiddenArea;
};

export const SETTINGS_DESTINATIONS: readonly SettingsDestination[] = phrases([
  {
    path: 'get-started',
    group: 'company',
    label: 'Company setup',
    description: 'Follow the steps to prepare your workspace and rehearse your first workflow.',
    icon: 'home',
    any: [],
    productAny: ['onboarding.manage'],
  },
  {
    path: 'license',
    group: 'company',
    label: 'License and support',
    description: 'Read installed license documents and maintenance notices.',
    icon: 'usage',
    any: ['license.view'],
  },
  {
    path: 'data',
    group: 'company',
    label: 'Export and import',
    description: 'Prepare an encrypted archive or review data imported into a new organization.',
    icon: 'arrow',
    any: ['organization.export', 'organization.import'],
  },
  {
    path: 'people',
    group: 'people',
    label: 'People and access',
    description: 'Invite teammates and manage who can work in this organization.',
    icon: 'people',
    any: ['member.manage', 'member.invite'],
  },
  {
    path: 'security',
    group: 'people',
    label: 'Security and sign-in',
    description: 'Protect your account and manage company sign-in and provisioning.',
    icon: 'safety',
    any: [],
    productAny: ['security_policy.manage', 'sso.manage'],
  },
  {
    path: 'connections',
    group: 'tools',
    label: 'Connected tools',
    description: 'Connect your tools and review their access to company work.',
    icon: 'connections',
    any: ['connection.manage'],
    area: 'connections',
  },
  {
    path: 'deployment',
    group: 'company',
    label: 'Where your data is kept',
    description: 'See which regions handle your data, and how it is kept apart from others.',
    icon: 'safety',
    any: ['tenancy.view'],
  },
  {
    path: 'settings/assistant',
    group: 'assistants',
    label: 'Personal assistants',
    description: 'Choose the assistant everyone gets, and who approves its email.',
    icon: 'assistants',
    any: ['agent.publish'],
  },
  {
    path: 'settings/models',
    group: 'assistants',
    label: 'Models',
    description: 'Choose which models may receive company information.',
    icon: 'models',
    any: ['model.manage', 'model.activate'],
  },
  {
    path: 'settings/budgets',
    group: 'assistants',
    label: 'Budgets and usage',
    description: 'See model usage and set spending limits before work runs.',
    icon: 'usage',
    any: ['usage.view', 'budget.manage'],
  },
  {
    path: 'settings/safety',
    group: 'assistants',
    label: 'AI safety controls',
    description: 'Pause model activity when something needs attention.',
    icon: 'safety',
    any: ['ai.halt'],
  },
  {
    path: 'settings/conversations',
    group: 'assistants',
    label: 'Assistant conversations',
    description: 'Read what people ask their assistants, and what came of it.',
    icon: 'inbox',
    any: ['agent.stop'],
  },
  {
    path: 'settings/agents/limits',
    group: 'assistants',
    label: 'Company limits for assistants',
    description: 'Set the most any assistant published here may be given.',
    icon: 'safety',
    any: [],
    productAny: ['security_policy.manage'],
  },
  {
    path: 'settings/skills/signers',
    group: 'assistants',
    label: 'Publisher keys',
    description: 'Choose which publishers may provide signed skill packages for your company.',
    icon: 'safety',
    any: ['skill.manage'],
    area: 'skills',
  },
  {
    path: 'settings/egress',
    group: 'assistants',
    label: 'Model data sharing',
    description: 'Inspect recorded sharing decisions and compare a proposed provider.',
    icon: 'safety',
    any: ['egress.view'],
  },
  {
    path: 'automation/developers',
    group: 'tools',
    icon: 'connections',
    label: 'API keys and webhooks',
    description: 'Let another system read work with a key, and tell it when work changes.',
    any: ['member.manage'],
  },
  {
    path: 'automation/audit',
    group: 'company',
    icon: 'safety',
    label: 'Audit export',
    description:
      'Download a range of your company’s audit log as one file, with a checksum an auditor can verify.',
    any: ['member.manage'],
  },
]);
