import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const c = await prisma.dealCase.findUnique({
    where: { id: params.id },
    include: { findings: { include: { comments: { include: { author: true } } } } },
  });
  if (!c) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const md = [`# Feedback for ${c.customerName}`, '', `Status: ${c.status}`, ''];
  for (const f of c.findings) {
    md.push(`## ${f.clauseKey} (${f.riskLevel})`, f.summary, '', `Customer: ${f.customerExcerpt}`, '', `Standard: ${f.standardExcerpt}`, '');
    for (const com of f.comments) md.push(`- ${com.author.name}: ${com.text}`);
    md.push('');
  }

  return new NextResponse(md.join('\n'), { headers: { 'content-type': 'text/markdown' } });
}
