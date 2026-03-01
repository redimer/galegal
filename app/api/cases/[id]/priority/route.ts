import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if ((session?.user as any)?.role !== 'MANAGER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { priority } = await req.json();
  await prisma.dealCase.update({ where: { id: params.id }, data: { priority } });
  await logAudit(params.id, (session!.user as any).id, 'PRIORITY_SET', { priority });
  return NextResponse.json({ ok: true });
}
