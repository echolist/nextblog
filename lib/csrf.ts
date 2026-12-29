import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// Stateless signed CSRF token: an attacker on another origin can neither read the
// token from our page (same-origin policy) nor forge one without AUTH_SECRET.
const TTL_MS = 12 * 60 * 60 * 1000;
const MIN_AGE_MS = 3000; // a human cannot fill the form in under 3s; bots submit instantly

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error('AUTH_SECRET is required');
  return value;
}

function sign(scope: string, iat: number, nonce: string): string {
  return createHmac('sha256', secret()).update(`csrf:${scope}:${iat}:${nonce}`).digest('hex');
}

export function createCsrfToken(scope: string, now = Date.now()): string {
  const nonce = randomBytes(12).toString('hex');
  return `${now}.${nonce}.${sign(scope, now, nonce)}`;
}

export type CsrfCheck = 'ok' | 'missing' | 'invalid' | 'expired' | 'too-fast';

// The scope binds the token to one post, so a token harvested on post A cannot
// be replayed against post B.
export function verifyCsrfToken(token: unknown, scope: string, now = Date.now()): CsrfCheck {
  if (typeof token !== 'string' || token.length < 20 || token.length > 200) return 'missing';
  const parts = token.split('.');
  if (parts.length !== 3) return 'invalid';
  const [iatRaw, nonce, mac] = parts;
  const iat = Number(iatRaw);
  if (!Number.isInteger(iat) || !nonce || !mac) return 'invalid';
  const expected = sign(scope, iat, nonce);
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return 'invalid';
  if (now - iat > TTL_MS) return 'expired';
  if (now - iat < MIN_AGE_MS) return 'too-fast';
  return 'ok';
}
