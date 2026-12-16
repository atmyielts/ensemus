import { canonicalId } from '@ensemus/application';
import { redirect } from 'next/navigation';
import { requireAccountTenant } from '@/server/tenant';

/** Paying moved to the invoice itself. This keeps an old bookmark or email link working. */
export default async function OldPaymentPage({
  params,
}: {
  params: Promise<{ organizationId: string; invoiceId: string }>;
}) {
  const { organizationId, invoiceId } = await params;
  const { context } = await requireAccountTenant(organizationId);
  redirect(
    `/o/${context.organizationId}/account/invoices/${encodeURIComponent(canonicalId(invoiceId))}`,
  );
}
