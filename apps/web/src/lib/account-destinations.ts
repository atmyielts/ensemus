// Account discovery only. The destination independently checks fresh membership and capability.
import { can } from '@ensemus/domain/policy';
import type { NavigationIcon } from '../components/navigation-model';
import { phrase } from './text';
export function accountDestinations(organizationId: string, role: string) {
  const base = `/o/${organizationId}/account`,
    items: { href: string; label: string; description: string; icon: NavigationIcon }[] = [];
  if (can(role, 'billing.view'))
    items.push({
      href: `${base}/billing`,
      label: phrase('Billing and subscription'),
      description: phrase('Billing details, plan changes and cancellation.'),
      icon: 'usage',
    });
  if (can(role, 'support.use'))
    items.push({
      href: `${base}/support`,
      label: phrase('Support'),
      description: phrase('Ask for help with your account or its standing.'),
      icon: 'people',
    });
  if (can(role, 'organization.export'))
    items.push({
      href: `${base}/exports`,
      label: phrase('Export your data'),
      description: phrase(
        'Prepare and retrieve an encrypted copy, including while service is paused.',
      ),
      icon: 'arrow',
    });
  if (can(role, 'retention.manage'))
    items.push({
      href: `${base}/retention`,
      label: phrase('Data retention'),
      description: phrase('Review how long records are kept and set approved retention rules.'),
      icon: 'safety',
    });
  if (can(role, 'legal_hold.manage'))
    items.push({
      href: `${base}/legal-holds`,
      label: phrase('Legal holds'),
      description: phrase('Preserve selected records and review existing holds.'),
      icon: 'safety',
    });
  if (can(role, 'offboarding.manage'))
    items.push({
      href: `${base}/leave`,
      label: phrase('Leave Ensemus'),
      description: phrase('Review the transition and the checks before erasure.'),
      icon: 'safety',
    });
  return items;
}
