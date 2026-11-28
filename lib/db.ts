import { Pool } from "pg";

// One connection pool per server instance, reused across requests.
// It is created on first use, so importing this file never needs
// DATABASE_URL (for example during a build).
let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }
    pool = new Pool({ connectionString, max: 5 });
  }
  return pool;
}

// The newest migration recorded by dbmate, or null if the database
// cannot be reached. Errors are logged, not thrown.
export async function getLatestMigration(): Promise<string | null> {
  try {
    const result = await getPool().query<{ version: string }>(
      "select version from schema_migrations order by version desc limit 1",
    );
    return result.rows[0]?.version ?? "none";
  } catch (error) {
    // Log a short text summary, not the raw error object.
    console.error(`Database check failed: ${describeError(error)}`);
    return null;
  }
}

// Turns any thrown value into one readable line,
// for example "AggregateError ECONNREFUSED".
function describeError(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as { code?: string }).code;
    return [error.name, code, error.message].filter(Boolean).join(" ");
  }
  return String(error);
}
