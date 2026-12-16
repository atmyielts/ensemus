import 'server-only';
import { AppError, type AccessChange } from '@ensemus/application';

/** A choice in the address that is no longer possible gives its reason, and the page still opens. */
export async function previewOf(read: Promise<AccessChange>): Promise<AccessChange | string> {
  try {
    return await read;
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
}
