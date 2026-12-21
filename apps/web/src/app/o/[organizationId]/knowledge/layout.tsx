import type { ReactNode } from 'react';
import { OneActionAtATime } from '@/components/one-action-at-a-time';
import { requireTenant } from '@/server/tenant';

/** The pages of this area are the tabs under each one's title (ADR-084). */
export default async function KnowledgeLayout({
  params,
  children,
}: {
  params: Promise<{ organizationId: string }>;
  children: ReactNode;
}) {
  await requireTenant((await params).organizationId);
  return (
    <OneActionAtATime>
      <div className="stack">{children}</div>
    </OneActionAtATime>
  );
}
