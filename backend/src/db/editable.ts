import { getTableColumns } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
// Detail pages send nested associations and stringified timestamps. Only take editable columns.
export function editable<T extends PgTable>(
  table: T,
  body: Record<string, unknown>,
  create = false,
): T['$inferInsert'] {
  const blocked = new Set(['id', 'created_at', 'updated_at']);
  if (!create) {
    blocked.add('academic_year_id');
    blocked.add('institution_id');
  }
  return Object.fromEntries(
    Object.entries(getTableColumns(table))
      .filter(([k]) => Object.prototype.hasOwnProperty.call(body, k) && !blocked.has(k))
      .map(([k, col]) => [k, body[k] === '' && col.dataType === 'number' ? null : body[k]]),
  ) as T['$inferInsert'];
}
