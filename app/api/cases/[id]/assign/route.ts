import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if ((session?.user as any)?.role !== 'MANAGER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { reviewerId } = await req.json();
  await prisma.dealCase.update({ where: { id: params.id }, data: { assignedToId: reviewerId } });
  await logAudit(params.id, (session!.user as any).id, 'ASSIGNED_REVIEWER', { reviewerId });
  return NextResponse.json({ ok: true });
}
