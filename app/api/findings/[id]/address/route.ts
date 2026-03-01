import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { addressed } = await req.json();
  await prisma.finding.update({ where: { id: params.id }, data: { addressed } });
  return NextResponse.json({ ok: true });
}
