import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { isCommentStatus } from '@/lib/comments';

async function requireStaff() {
  const user = await getAuth();
  if (!user || user.role === 'AUTHOR') return null; // AUTHORs don't moderate comments
  return user;
}

export async function GET(req: NextRequest) {
  if (!(await requireStaff())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const raw = new URL(req.url).searchParams.get('status');
  const status = isCommentStatus(raw) ? raw : undefined;
  const [grouped, comments] = await Promise.all([
    prisma.comment.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.comment.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true, parentId: true, author: true, email: true, content: true, status: true, createdAt: true,
        post: { select: { id: true, title: true, slug: true } },
        parent: { select: { author: true } },
      },
    }),
  ]);
  const counts = { ALL: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 } as Record<string, number>;
  for (const g of grouped) { counts[g.status] = g._count._all; counts.ALL += g._count._all; }
  return NextResponse.json({ counts, comments });
}

async function moderate(req: NextRequest, action: 'status' | 'delete') {
  if (!(await requireStaff())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) return NextResponse.json({ error: 'Bad request' }, { status: 400 });

  if (action === 'delete') {
    // Comment has onDelete: Cascade on parentId, so replies disappear with the thread.
    await prisma.comment.deleteMany({ where: { id } });
    return NextResponse.json({ ok: true });
  }
  if (!isCommentStatus(body.status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  const updated = await prisma.comment.updateMany({ where: { id }, data: { status: body.status } });
  return NextResponse.json({ ok: updated.count > 0 });
}

export async function PATCH(req: NextRequest) { return moderate(req, 'status'); }
export async function DELETE(req: NextRequest) { return moderate(req, 'delete'); }
