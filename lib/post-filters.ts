// Pure URL-state logic for the dashboard post list. No next/prisma imports so it stays unit-testable.
import { ownFilter } from './content';

export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
export type RawParams = Record<string, string | string[] | undefined>;

export type PostListParams = {
  q: string;
  status: '' | PostStatus;
  category: string;
  author: string;
  per: number;
  page: number;
  active: boolean; // any filter narrowing the list -> show Reset
};

export const PER_OPTIONS = [10, 20, 50] as const;
export const STATUSES: readonly PostStatus[] = ['DRAFT', 'PUBLISHED', 'SCHEDULED'];
const MAX_Q = 100;

const one = (v: unknown) => (Array.isArray(v) ? v[0] : typeof v === 'string' ? v : '');
const int = (v: unknown) => {
  const n = Number(one(v).trim());
  return Number.isInteger(n) ? n : NaN;
};

export function parsePostListParams(raw: RawParams, role: string): PostListParams {
  const q = one(raw.q).trim().slice(0, MAX_Q);
  const rawStatus = one(raw.status).toUpperCase();
  const status: PostListParams['status'] = (STATUSES as readonly string[]).includes(rawStatus) ? (rawStatus as PostStatus) : '';
  const category = one(raw.category).slice(0, 64);
  const rawAuthor = one(raw.author).slice(0, 64);
  // AUTHORs only ever list their own posts, whatever ?author= says
  const author = role === 'AUTHOR' ? '' : rawAuthor;
  const rawPer = int(raw.per);
  const per = (PER_OPTIONS as readonly number[]).includes(rawPer) ? rawPer : 10;
  const rawPage = int(raw.page);
  const page = rawPage >= 1 ? rawPage : 1;
  return { q, status, category, author, per, page, active: !!(q || status || category || rawAuthor) };
}

export function buildPostWhere(
  user: { id: string; role: string },
  p: Pick<PostListParams, 'q' | 'status' | 'category' | 'author'>,
): Record<string, unknown> {
  // ownFilter first: a later authorId key would silently overwrite an AUTHOR's own filter
  const where: Record<string, unknown> = { ...ownFilter(user) };
  if (user.role !== 'AUTHOR' && p.author) where.authorId = p.author;
  if (p.status) where.status = p.status;
  if (p.category) where.categoryId = p.category;
  if (p.q) where.OR = [{ title: { contains: p.q, mode: 'insensitive' } }, { slug: { contains: p.q, mode: 'insensitive' } }];
  return where;
}

export function pageList(page: number, pages: number): (number | '…')[] {
  const total = Math.max(1, pages);
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const current = Math.min(Math.max(1, page), total);
  const out: (number | '…')[] = [1];
  // 1 … 4 5 [6] 7 8 … 20 / 1 2 3 4 [5] … 20 — keep two neighbours, at least three numbers on the short side
  const start = Math.max(2, Math.min(current - 2, total - 4));
  const end = Math.min(total - 1, Math.max(current + 2, 5));
  if (start > 2) out.push('…');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('…');
  out.push(total);
  return out;
}

// Canonical /dashboard href: filters kept, empties and defaults dropped (page 1 and per 10 are the defaults).
export function listHref(base: Record<string, unknown>, overrides: Record<string, unknown> = {}): string {
  const merged = { ...base, ...overrides };
  const value = (v: unknown) => (Array.isArray(v) ? (v[0] as string | undefined) : (v as string | undefined)) || '';
  const flat = { q: value(merged.q), status: value(merged.status).toLowerCase(), category: value(merged.category), author: value(merged.author), per: value(merged.per), page: value(merged.page) };
  const qs = new URLSearchParams();
  const add = (k: string, v: string, isDefault = false) => { if (v && !isDefault) qs.set(k, v); };
  add('q', flat.q);
  add('status', flat.status);
  add('category', flat.category);
  add('author', flat.author);
  add('per', String(flat.per), flat.per === '' || Number(flat.per) === 10);
  add('page', String(flat.page), flat.page === '' || flat.page === '1');
  const s = qs.toString();
  return s ? `/dashboard?${s}` : '/dashboard';
}
