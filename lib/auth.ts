import { cookies } from 'next/headers';
import { verify } from './jwt';
import { prisma } from './prisma';

export interface AuthUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR';
}

export async function getAuth(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth')?.value;
  if (!token) return null;

  const payload = await verify(token);
  if (!payload || !payload.id) return null;

  const user = await prisma.user.findUnique({ where: { id: payload.id as string } });
  if (!user) return null;
  return { id: user.id, email: user.email, role: user.role };
}

export function requireAuth(minRole?: AuthUser['role']) {
  return async () => {
    const user = await getAuth();
    if (!user) throw new Error('Unauthorized');

    if (minRole && !canAccess(user.role, minRole)) {
      throw new Error('Forbidden');
    }

    return user;
  };
}

export function canAccess(userRole: string, minRequired: string): boolean {
  const hierarchy = { ADMIN: 3, EDITOR: 2, AUTHOR: 1 };
  return (hierarchy[userRole as keyof typeof hierarchy] || 0) >= (hierarchy[minRequired as keyof typeof hierarchy] || 0);
}
