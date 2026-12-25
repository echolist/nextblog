import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDatabaseUrl } from '../lib/db-url.ts';

test('adds pgbouncer params to Supabase transaction pooler (6543)', () => {
  const out = normalizeDatabaseUrl('postgresql://postgres.abc:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres');
  const url = new URL(out);
  assert.equal(url.port, '6543');
  assert.equal(url.searchParams.get('pgbouncer'), 'true');
  assert.equal(url.searchParams.get('connection_limit'), '1');
});

test('leaves session pooler (5432) and non-pooler URLs untouched', () => {
  const raw = 'postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres';
  assert.equal(normalizeDatabaseUrl(raw), raw);
  const local = 'postgresql://postgres:postgres@localhost:5432/nextblog';
  assert.equal(normalizeDatabaseUrl(local), local);
});

test('keeps existing query params and does not duplicate pgbouncer', () => {
  const raw = 'postgresql://postgres:pw@host:6543/postgres?pgbouncer=true&sslmode=require';
  const url = new URL(normalizeDatabaseUrl(raw));
  assert.equal(url.searchParams.getAll('pgbouncer').length, 1);
  assert.equal(url.searchParams.get('sslmode'), 'require');
});

test('returns undefined for missing/empty env', () => {
  assert.equal(normalizeDatabaseUrl(undefined), undefined);
});
