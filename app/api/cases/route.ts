import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const customerName = String(form.get('customer_name') || '');
  if (!customerName) return NextResponse.json({ error: 'customer_name required' }, { status: 400 });

  const deal = await prisma.dealCase.create({
    data: {
      customerName,
      sellerId: (session.user as any).id,
      dealSizeAmount: Number(form.get('deal_size_amount')) || null,
      dealSizeCurrency: String(form.get('deal_size_currency') || 'EUR'),
      deadline: form.get('deadline') ? new Date(String(form.get('deadline'))) : null,
      status: 'SUBMITTED',
    },
  });

  const uploadsDir = '/data/uploads';
  await fs.mkdir(uploadsDir, { recursive: true });

  for (const key of ['customer_contract', 'customer_dpa']) {
    const file = form.get(key) as File | null;
    if (!file || file.size === 0) continue;
    const bytes = Buffer.from(await file.arrayBuffer());
    const fileName = `${deal.id}-${key}-${Date.now()}-${file.name}`;
    const filePath = path.join(uploadsDir, fileName);
    await fs.writeFile(filePath, bytes);

    await prisma.document.create({
      data: {
        dealCaseId: deal.id,
        docType: key === 'customer_contract' ? 'CUSTOMER_CONTRACT' : 'CUSTOMER_DPA',
        filePath,
        mimeType: file.type || 'application/octet-stream',
        originalFileName: file.name,
      },
    });
  }

  await logAudit(deal.id, (session.user as any).id, 'CASE_CREATED', { customerName });
  return NextResponse.json({ id: deal.id });
}
