import { Role } from '@prisma/client';
import { auth } from './auth';

export async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');
  return session.user as any;
}

export function requireRole(user: any, roles: Role[]) {
  if (!roles.includes(user.role)) throw new Error('Forbidden');
}
