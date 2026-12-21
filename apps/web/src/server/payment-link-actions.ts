'use server';

// Payme and Click payment links (ADR-069). Each action resolves the person again from the session. Nothing
// here calls Payme or Click.
import { AppError, canonicalId } from '@ensemus/application';
import {
  cancelPaymentLink,
  draftPaymentLink,
  setPaymentLinkSettings,
} from '@ensemus/application/invoice-payment-drafts';
import { redirect } from 'next/navigation';
import { pickedWork } from '@/lib/picked-work';
import { requireTenant } from './tenant';

const page = (organizationId: string) => `/o/${organizationId}/automation/payments`;
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};
const idOf = (form: FormData, name: string) => canonicalId(text(form, name));
const codeOf = (error: unknown) => (error instanceof AppError ? error.code : 'INVALID_INPUT');

async function act(organizationId: string, work: () => Promise<unknown>) {
  let target = `${page(organizationId)}?notice=saved`;
  try {
    await work();
  } catch (error) {
    target = `${page(organizationId)}?error=${codeOf(error)}`;
  }
  redirect(target);
}

export async function savePaymentSettingsAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  const optional = (name: string) => (text(form, name) ? { [name]: text(form, name) } : {});
  await act(organizationId, () =>
    setPaymentLinkSettings(database, context, {
      ...optional('paymeMerchantId'),
      ...optional('clickServiceId'),
      ...optional('clickMerchantId'),
      returnUrl: text(form, 'returnUrl'),
    }),
  );
}

export async function draftPaymentLinkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () =>
    draftPaymentLink(database, context, {
      workUnitId: canonicalId(pickedWork(form)),
      provider: text(form, 'provider'),
      amountSom: text(form, 'amount'),
      description: text(form, 'description'),
    }),
  );
}

export async function cancelPaymentLinkAction(organizationId: string, form: FormData) {
  const { context, database } = await requireTenant(organizationId);
  await act(organizationId, () => cancelPaymentLink(database, context, idOf(form, 'id')));
}
