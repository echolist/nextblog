import { createHmac } from 'node:crypto';

// Pure comment helpers (no prisma / next imports) so they stay unit-testable.
export type CommentStatusValue = 'PENDING' | 'APPROVED' | 'REJECTED';
export const COMMENT_STATUSES: readonly CommentStatusValue[] = ['PENDING', 'APPROVED', 'REJECTED'];
export const COMMENT_LIMITS = { author: 80, email: 254, content: 2000 };
export const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };

export type CommentFields = { author: string; email: string; content: string; tooLong: boolean };
export type CommentFieldError = 'invalidAuthor' | 'invalidEmail' | 'invalidContent';

// Control characters (except tab/newline) stripped; content is stored as plain text
// and React escapes it on render, so no HTML can be injected through a comment.
export function text(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

export function parseCommentFields(body: unknown): CommentFields {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const rawContent = typeof b.content === 'string' ? b.content : '';
  return {
    author: text(b.author, COMMENT_LIMITS.author),
    email: text(b.email, COMMENT_LIMITS.email).toLowerCase(),
    content: text(b.content, COMMENT_LIMITS.content),
    tooLong: rawContent.length > COMMENT_LIMITS.content,
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateComment(f: CommentFields): CommentFieldError | null {
  if (f.author.length < 2) return 'invalidAuthor';
  if (!EMAIL.test(f.email)) return 'invalidEmail';
  if (f.tooLong || f.content.length < 2) return 'invalidContent';
  return null;
}

// IPs are never stored raw: HMAC with AUTH_SECRET, so the table cannot be reversed
// into visitor IP addresses even if the database leaks.
export function hashIp(ip: string): string {
  return createHmac('sha256', process.env.AUTH_SECRET || 'nextblog-dev').update(`ip:${ip}`).digest('hex').slice(0, 32);
}

// First hop of x-forwarded-for is the client behind Vercel/nginx; no header (local dev) is 'local'.
export function clientIp(forwardedFor: string | null, realIp: string | null): string {
  const first = (forwardedFor || '').split(',')[0].trim();
  return first || realIp?.trim() || 'local';
}

export function isCommentStatus(value: unknown): value is CommentStatusValue {
  return typeof value === 'string' && (COMMENT_STATUSES as readonly string[]).includes(value);
}

export type CommentRow = { id: string; parentId: string | null; author: string; content: string; createdAt: Date | string };
export type CommentNode = CommentRow & { replies: CommentRow[] };

// Public threads are one level deep: top-level comments plus their replies.
// A reply whose parent was rejected never surfaces because we only walk top-level rows.
export function buildCommentTree(rows: CommentRow[]): CommentNode[] {
  const tops: CommentNode[] = rows.filter(r => !r.parentId).map(r => ({ ...r, replies: [] }));
  const index = new Map(tops.map(t => [t.id, t]));
  for (const r of rows) if (r.parentId) index.get(r.parentId)?.replies.push(r);
  return tops;
}
