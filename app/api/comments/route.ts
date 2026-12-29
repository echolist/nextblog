import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyCsrfToken, createCsrfToken } from '@/lib/csrf';
import { verifyTurnstile } from '@/lib/turnstile';
import { buildCommentTree, clientIp, hashIp, isCommentStatus, parseCommentFields, RATE_LIMIT, validateComment, type CommentStatusValue } from '@/lib/comments';

const MAX_BODY = 16_000; // bytes; a comment is at most ~2KB, anything bigger is dropped before parsing

export async function GET(req: NextRequest) {
  const sp = new URL(req.url).searchParams;
  const postId = sp.get('postId');
  if (!postId) return NextResponse.json({ error: 'postId required' }, { status: 400 });
  // Public calls can only ever read APPROVED comments, whatever the query says.
  const status: CommentStatusValue = 'APPROVED';
  const rows = await prisma.comment.findMany({
    where: { postId, status },
    orderBy: { createdAt: 'asc' },
    select: { id: true, parentId: true, author: true, content: true, createdAt: true },
  });
  return NextResponse.json({ comments: buildCommentTree(rows) });
}

export async function POST(req: NextRequest) {
  const length = Number(req.headers.get('content-length') || '0');
  if (length > MAX_BODY) return NextResponse.json({ error: 'invalidContent' }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ error: 'invalidContent' }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalidContent' }, { status: 400 });
  }

  const postId = typeof body.postId === 'string' ? body.postId : '';
  const parentId = typeof body.parentId === 'string' && body.parentId ? body.parentId : null;
  const fields = parseCommentFields(body);

  // 1. Cheap checks first: field validation, then the signed token (pure crypto, no I/O).
  const invalid = validateComment(fields);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
  if (!postId) return NextResponse.json({ error: 'invalidContent' }, { status: 400 });
  const csrf = verifyCsrfToken(body.csrfToken, postId);
  if (csrf !== 'ok') return NextResponse.json({ error: csrf === 'too-fast' ? 'tooFast' : 'csrf' }, { status: 403 });

  // 2. Rate limit per hashed IP before any external call: a flood never reaches Turnstile.
  const ip = clientIp(req.headers.get('x-forwarded-for'), req.headers.get('x-real-ip'));
  const ipHash = hashIp(ip);
  const since = new Date(Date.now() - RATE_LIMIT.windowMs);
  const recent = await prisma.commentRateLimit.count({ where: { ipHash, createdAt: { gte: since } } });
  if (recent >= RATE_LIMIT.max) {
    return NextResponse.json({ error: 'rateLimited' }, { status: 429, headers: { 'Retry-After': String(Math.ceil(RATE_LIMIT.windowMs / 1000)) } });
  }
  // Record every attempt that got past CSRF (bad captcha included) so spam is capped
  // and cannot be turned into unlimited calls to Cloudflare. Old rows are pruned inline.
  await prisma.commentRateLimit.create({ data: { ipHash } });
  await prisma.commentRateLimit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - RATE_LIMIT.windowMs * 6) } } }).catch(() => {});

  // 3. Honeypot: a real person never fills "website" (hidden by CSS). Pretend success, store nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true, pending: true, csrfToken: createCsrfToken(postId) });
  }

  // 4. Captcha (fails closed when TURNSTILE_SECRET_KEY is unset).
  if (!(await verifyTurnstile(body.captcha, ip))) return NextResponse.json({ error: 'captcha' }, { status: 400 });

  // 5. The post must exist and be published; a reply may only point at a top-level comment on the same post.
  const post = await prisma.post.findFirst({ where: { id: postId, status: 'PUBLISHED' }, select: { id: true } });
  if (!post) return NextResponse.json({ error: 'invalidContent' }, { status: 404 });
  if (parentId) {
    const parent = await prisma.comment.findFirst({ where: { id: parentId, postId, status: 'APPROVED', parentId: null }, select: { id: true } });
    if (!parent) return NextResponse.json({ error: 'invalidContent' }, { status: 400 });
  }

  // One attempt = one row (already created in step 2); don't count the success twice.
  const comment = await prisma.comment.create({
    data: { postId, parentId, author: fields.author, email: fields.email, content: fields.content, ipHash },
    select: { id: true, createdAt: true },
  });

  // Always PENDING: nothing shows on the public site until an admin accepts it.
  return NextResponse.json({ ok: true, pending: true, id: comment.id, csrfToken: createCsrfToken(postId) }, { status: 201 });
}
