// Trusted operator command (ADR-076). node dist/ops.js invoice <record-payment|void> --file <JSON>
// `record-payment` says that the whole amount of one invoice came outside the platform, such as by a bank
// transfer. `void` ends an invoice nobody should pay. Neither moves money. Both need two roles at once:
// DATABASE_URL_OPERATOR states it, and DATABASE_URL_APP records it (migration 0934).
// Amounts are decimal strings in micros, as in the catalog files.
import { readFileSync, statSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { AppError } from '@ensemus/application';
import {
  createInvoiceStatements,
  invoiceCommandSchemas,
  recordOutsidePayment,
  voidInvoiceAsOperator,
  type OperatorVoid,
  type OutsidePayment,
} from '@ensemus/application/saas/operator-invoices';
import { createStandingAgentHaltPort } from '@ensemus/application/saas/standing-agent-port';
import { readSecret } from '@ensemus/config';
import { openAppDatabase } from '@ensemus/database';
import { openOperatorDatabase } from '@ensemus/database/operator';
import { microsFromWire } from '@ensemus/saas/money';
import { createLogger, errorCode } from '@ensemus/telemetry';

const log = createLogger('invoice-command');
const MAX_INPUT_BYTES = 1024 * 1024;
const DONE = 0;
const FAILED = 1;
const REFUSED = 2;
/** The role may not log in, or its password is wrong. */
const ROLE_REFUSED = ['42501', '28P01', '28000'];

type Prepared =
  { command: 'record-payment'; input: OutsidePayment } | { command: 'void'; input: OperatorVoid };

function prepare(args: string[]): Prepared {
  const [command, ...flags] = args;
  if (command !== 'record-payment' && command !== 'void') throw new Error('INVALID_COMMAND');
  const { values } = parseArgs({
    args: flags,
    strict: true,
    allowPositionals: false,
    options: { file: { type: 'string', multiple: true } },
  });
  const path = values.file?.[0];
  if (values.file?.length !== 1 || !path) throw new Error('INVALID_INPUT');
  const stat = statSync(path);
  if (!stat.isFile() || stat.size < 1 || stat.size > MAX_INPUT_BYTES)
    throw new Error('INVALID_INPUT');
  const data: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (command === 'void') return { command, input: invoiceCommandSchemas.voidInvoice.parse(data) };
  const amount = (data as { amountMicros?: unknown } | null)?.amountMicros;
  if (typeof amount !== 'string') throw new Error('INVALID_AMOUNT');
  return {
    command,
    input: invoiceCommandSchemas.recordPayment.parse({
      ...(data as object),
      amountMicros: microsFromWire(amount),
    }),
  };
}

export async function invoiceCommand(args: string[]): Promise<number> {
  let prepared: Prepared;
  let urls: { app: string; operator: string };
  try {
    // A bad amount, file or missing credential is refused before any database can be opened.
    prepared = prepare(args);
    urls = {
      app: readSecret('DATABASE_URL_APP'),
      operator: readSecret('DATABASE_URL_OPERATOR'),
    };
  } catch {
    log.error('invoice.refused', { reasonCode: 'INVALID_COMMAND_OR_CONFIGURATION' });
    return REFUSED;
  }
  const { organizationId } = prepared.input;
  const operator = openOperatorDatabase(urls.operator);
  const database = openAppDatabase(urls.app);
  try {
    const statements = createInvoiceStatements(operator.db);
    const agents = createStandingAgentHaltPort();
    if (prepared.command === 'record-payment') {
      const result = await recordOutsidePayment(database.db, statements, prepared.input, agents);
      log.info('invoice.payment_recorded', {
        organizationId,
        tableRef: `payment:${result.paymentId}`,
        reasonCode: result.outcome.toUpperCase(),
      });
    } else {
      const outcome = await voidInvoiceAsOperator(database.db, statements, prepared.input, agents);
      log.info('invoice.voided', {
        organizationId,
        tableRef: `invoice:${prepared.input.invoiceId}`,
        reasonCode: outcome.toUpperCase(),
      });
    }
    return DONE;
  } catch (error) {
    const code = errorCode(error);
    const refused = error instanceof AppError || ROLE_REFUSED.includes(code);
    log.error(refused ? 'invoice.refused' : 'invoice.failed', { organizationId, errorCode: code });
    return refused ? REFUSED : FAILED;
  } finally {
    await database.close();
    await operator.close();
  }
}
