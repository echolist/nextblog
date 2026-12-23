import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PROTECTED = ['/dashboard'];

async function verifyAuth(req: NextRequest) {
  const token = req.cookies.get('auth')?.value;
  if (!token) return null;

  try {
    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error('AUTH_SECRET is required');
    
    const key = new TextEncoder().encode(secret);
    const result = await jwtVerify(token, key);
    return result.payload;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtected = PROTECTED.some(p => path.startsWith(p));

  if (isProtected) {
    const payload = await verifyAuth(req);
    if (!payload) {
      const returnTo = new URL(path, req.url).toString().substring(req.url.length - path.length - 1);
      return NextResponse.redirect(new URL(`/login?returnTo=${encodeURIComponent(returnTo)}`, req.url));
    }
  }

  return NextResponse.next();
}

export const config = { matcher: ['/dashboard/:path*'] };
