import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sign } from '@/lib/jwt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const email = new URL(req.url).searchParams.get('email');
  const secret = process.env.AUTH_SECRET;
  const report: Record<string, unknown> = {
    hasAuthSecret: Boolean(secret),
    authSecretLength: secret ? secret.length : 0,
    vercelEnv: process.env.VERCEL_ENV ?? null,
  };

  try {
    const user = await prisma.user.findUnique({ where: { email: email ?? 'admin@example.com' }, select: { id: true, email: true, role: true } });
    report.userFound = Boolean(user);
    report.userRole = user?.role ?? null;
  } catch (err) {
    const e = err as Error & { code?: string };
    report.userLookup = { code: e.code ?? null, message: String(e.message).slice(0, 300) };
  }

  try {
    const token = await sign({ id: 'probe', email: 'probe@example.com', role: 'ADMIN' });
    report.jwtSign = `ok (${token.length} chars)`;
  } catch (err) {
    report.jwtSign = { error: String((err as Error).message).slice(0, 300) };
  }

  return NextResponse.json(report);
}
