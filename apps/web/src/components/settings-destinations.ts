// The pages of the Administration index, in the order shown. Apart from the menu so that its words are asked for where
// the index is drawn, and are not handed to the browser with the menu of every page (ADR-075).
import type { Capability } from '@ensemus/domain/policy';
import type { ProductCapability } from '@ensemus/domain/product-policy';
import type { HiddenArea } from '../lib/feature-off';
import { phrases } from '../lib/text';
import type { NavigationIcon } from './navigation-model';

export type SettingsDestination = {
  path: string;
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
    label: 'Company setup',
    description: 'Follow the steps to prepare your workspace and rehearse your first workflow.',
    icon: 'home',
    any: [],
    productAny: ['onboarding.manage'],
  },
  {
    path: 'license',
    label: 'License and support',
    description: 'Read installed license documents and maintenance notices.',
    icon: 'usage',
    any: ['license.view'],
  },
  {
    path: 'data',
    label: 'Export and import',
    description: 'Prepare an encrypted archive or review data imported into a new organization.',
    icon: 'arrow',
    any: ['organization.export', 'organization.import'],
  },
  {
    path: 'security',
    label: 'Security and sign-in',
    description: 'Protect your account and manage company sign-in and provisioning.',
    icon: 'safety',
    any: [],
    productAny: ['security_policy.manage', 'sso.manage'],
  },
  {
    path: 'people',
    label: 'People and access',
    description: 'Invite teammates and manage who can work in this organization.',
    icon: 'people',
    any: ['member.manage', 'member.invite'],
  },
  {
    path: 'connections',
    label: 'Connected tools',
    description: 'Connect your tools and review their access to company work.',
    icon: 'connections',
    any: ['connection.manage'],
    area: 'connections',
  },
  {
    path: 'deployment',
    label: 'Where your data is kept',
    description: 'See which regions handle your data, and how it is kept apart from others.',
    icon: 'safety',
    any: ['tenancy.view'],
  },
  {
    path: 'settings/models',
    label: 'Models',
    description: 'Choose which models may receive company information.',
    icon: 'models',
    any: ['model.manage', 'model.activate'],
  },
  {
    path: 'settings/budgets',
    label: 'Budgets and usage',
    description: 'See model usage and set spending limits before work runs.',
    icon: 'usage',
    any: ['usage.view', 'budget.manage'],
  },
  {
    path: 'settings/safety',
    label: 'AI safety controls',
    description: 'Pause model activity when something needs attention.',
    icon: 'safety',
    any: ['ai.halt'],
  },
  {
    path: 'settings/assistant',
    label: 'Personal assistants',
    description: 'Choose the assistant everyone gets, and who approves its email.',
    icon: 'assistants',
    any: ['agent.publish'],
  },
  {
    path: 'settings/conversations',
    label: 'Assistant conversations',
    description: 'Read what people ask their assistants, and what came of it.',
    icon: 'inbox',
    any: ['agent.stop'],
  },
  {
    path: 'settings/agents/limits',
    label: 'Company limits for assistants',
    description: 'Set the most any assistant published here may be given.',
    icon: 'safety',
    any: [],
    productAny: ['security_policy.manage'],
  },
  {
    path: 'settings/skills/signers',
    label: 'Publisher keys',
    description: 'Choose which publishers may provide signed skill packages for your company.',
    icon: 'safety',
    any: ['skill.manage'],
    area: 'skills',
  },
  {
    path: 'settings/egress',
    label: 'Model data sharing',
    description: 'Inspect recorded sharing decisions and compare a proposed provider.',
    icon: 'safety',
    any: ['egress.view'],
  },
]);
