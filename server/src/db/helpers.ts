import type { Database, BindParams, SqlValue } from "sql.js";

export function queryAll<T>(db: Database, sql: string, params?: BindParams): T[] {
  if (params) {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return rows;
  }

  const result = db.exec(sql);
  if (result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row: SqlValue[]) => {
    const obj: Record<string, unknown> = {};
    for (let i = 0; i < columns.length; i++) {
      obj[columns[i]] = row[i];
    }
    return obj as T;
  });
}

export function queryOne<T>(db: Database, sql: string, params?: BindParams): T | undefined {
  const rows = queryAll<T>(db, sql, params);
  return rows[0];
}
