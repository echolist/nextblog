import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await prisma.post.update({ where: { id }, data: { viewCount: { increment: 1 } } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
}
