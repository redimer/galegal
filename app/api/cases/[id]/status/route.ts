import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!(session?.user as any)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { status } = await req.json();
  await prisma.dealCase.update({ where: { id: params.id }, data: { status } });
  await logAudit(params.id, (session!.user as any).id, 'STATUS_CHANGED', { status });
  return NextResponse.json({ ok: true });
}
