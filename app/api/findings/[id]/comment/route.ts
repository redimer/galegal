import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { text } = await req.json();
  const finding = await prisma.finding.findUnique({ where: { id: params.id } });
  if (!finding) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await prisma.comment.create({ data: { findingId: params.id, text, authorId: (session.user as any).id } });
  await logAudit(finding.dealCaseId, (session.user as any).id, 'COMMENT_ADDED', { findingId: params.id });
  return NextResponse.json({ ok: true });
}
