'use server';

// Every action is a public endpoint. Each one resolves the person and tenant again from the session, and
// the service decides whether they can see the work and whether the comment is theirs.
import {
  addWorkComment,
  AppError,
  deleteWorkComment,
  editWorkComment,
  idSchema,
} from '@ensemus/application';
import { MAX_COMMENT_LENGTH } from '@ensemus/domain/work-comment';
import { revalidatePath } from 'next/cache';
import type { CommentFormState } from '@/lib/form-state';
import { finishAction, formId, formInt, formText, refusalCodeFor } from './action-outcome';
import { inWords } from './language';
import { requireTenant } from './tenant';

export async function saveCommentFormAction(
  _previous: CommentFormState,
  form: FormData,
): Promise<CommentFormState> {
  const org = formId(form, 'organizationId');
  const workUnitId = formId(form, 'workUnitId');
  const tenant = await requireTenant(org);
  const { context, database } = tenant;
  const here = `/o/${org}/work/${workUnitId}`;
  const body = formText(form, 'body');
  const mentions = form.getAll('mentions').filter((id): id is string => typeof id === 'string');
  const values = { body, mentions };
  // Named here, so the person hears what is wrong with everything they typed still in place.
  if (!body.trim()) return { code: 'INVALID_INPUT', field: 'empty', values };
  if (body.trim().length > MAX_COMMENT_LENGTH)
    return { code: 'INVALID_INPUT', field: 'long', values };
  const commentId = formText(form, 'commentId');
  const requestKey = idSchema.safeParse(formText(form, 'requestKey'));
  try {
    if (commentId)
      await editWorkComment(database, context, {
        commentId,
        expectedVersion: formInt(form, 'version'),
        body,
        mentions,
      });
    else
      await addWorkComment(database, context, {
        workUnitId,
        body,
        mentions,
        ...(requestKey.success ? { requestKey: requestKey.data } : {}),
      });
  } catch (error) {
    return inWords({ code: await refusalCodeFor(tenant, error, here), values });
  }
  revalidatePath(here);
  return { saved: true };
}

export async function deleteCommentAction(form: FormData) {
  const org = formId(form, 'organizationId');
  const tenant = await requireTenant(org);
  const here = `/o/${org}/work/${formId(form, 'workUnitId')}`;
  await finishAction(tenant, { back: here, next: `${here}#comments` }, async () => {
    // Something that cannot be undone has to be meant. Browsers check the box, and so does this.
    if (formText(form, 'confirm') !== 'yes') throw new AppError('INVALID_INPUT');
    await deleteWorkComment(tenant.database, tenant.context, {
      commentId: formId(form, 'commentId'),
      expectedVersion: formInt(form, 'version'),
    });
  });
}
