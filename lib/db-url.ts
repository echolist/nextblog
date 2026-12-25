/**
 * Normalize a Postgres connection string for the environment it runs in.
 *
 * Supabase's transaction-mode pooler (port 6543) does not support prepared
 * statements, so Prisma must be told to disable them with `pgbouncer=true`.
 * Without it the pooler answers `42P05: prepared statement "s0" already exists`.
 *
 * Serverless runtimes should also keep a single connection per instance,
 * hence `connection_limit=1`.
 */
export function normalizeDatabaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let url: URL;
  try {
    url = new URL(raw.replace(/^postgres:\/\//, 'postgresql://'));
  } catch {
    return raw;
  }
  if (url.port === '6543') {
    if (url.searchParams.get('pgbouncer') !== 'true') url.searchParams.set('pgbouncer', 'true');
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '1');
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '0');
  }
  return url.toString();
}
