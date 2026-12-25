import { NextResponse } from 'next/server';
import { lookup } from 'node:dns/promises';
import net from 'node:net';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function tcpProbe(host: string, port: number, timeoutMs = 5000): Promise<{ ok: boolean; ms: number; error?: string }> {
  const started = Date.now();
  return new Promise((resolve) => {
    const socket = net.connect({ host, port, timeout: timeoutMs });
    const finish = (ok: boolean, error?: string) => {
      socket.destroy();
      resolve({ ok, ms: Date.now() - started, error });
    };
    socket.on('connect', () => finish(true));
    socket.on('timeout', () => finish(false, 'timeout'));
    socket.on('error', (err) => finish(false, (err as NodeJS.ErrnoException).code || String(err)));
  });
}

export async function GET(req: Request) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return NextResponse.json({ hasUrl: false }, { status: 500 });
  }
  const parsed = new URL(url.replace(/^postgres:\/\//, 'postgresql://'));
  const overrideHost = new URL(req.url).searchParams.get('host');
  const overridePort = new URL(req.url).searchParams.get('port');
  const host = overrideHost || parsed.hostname;
  const port = Number(overridePort || parsed.port || 5432);

  const report: Record<string, unknown> = {
    node: process.version,
    envHost: parsed.hostname,
    envPort: Number(parsed.port || 5432),
    testedHost: host,
    testedPort: port,
    user: parsed.username,
    params: Object.fromEntries(parsed.searchParams.entries()),
    hasPgbouncerParam: parsed.searchParams.get('pgbouncer') === 'true',
    vercelRegion: process.env.VERCEL_REGION ?? null,
  };

  try {
    report.dns = await lookup(host, { all: true });
  } catch (err) {
    report.dns = { error: (err as NodeJS.ErrnoException).code || String(err) };
  }

  report.tcp = await tcpProbe(host, port);

  if (overrideHost || overridePort) {
    return NextResponse.json(report, { status: 200 });
  }

  try {
    await prisma.$queryRaw`select 1 as ok`;
    report.prisma = 'ok';
  } catch (err) {
    const e = err as Error & { code?: string };
    report.prisma = { name: e.name, code: e.code, message: String(e.message).slice(0, 600) };
  }

  return NextResponse.json(report, { status: 200 });
}
