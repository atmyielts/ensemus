// The rule for opening work, for a query that asks it of many rows.
import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';

/**
 * The same answer as `knowledge.can_read_work(work, reader)`, from the same two rules (migration 0922). They are
 * named here where PostgreSQL can fold them into the query, so each row costs index lookups. The function
 * starts a query of its own for every row, which is fine for one Work Unit and slow for a company's worth.
 */
export function readableWork(work: SQLWrapper, reader: SQLWrapper): SQL {
  return sql`(exists(select 1 from knowledge.work_own_open_to(${work}, ${reader}))
    and not exists(select 1 from knowledge.work_input_refusals(${work}, ${reader})))`;
}
