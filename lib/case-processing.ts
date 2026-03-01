import { DocType } from '@prisma/client';
import { prisma } from './prisma';
import { extractText, normalizeText } from './text';
import { generateFindings } from './policy-engine';

export async function processCase(caseId: string) {
  const deal = await prisma.dealCase.findUnique({
    where: { id: caseId },
    include: { documents: true },
  });
  if (!deal) return;

  try {
    const policies = await prisma.policy.findMany();
    const summaries: string[] = [];

    for (const doc of deal.documents.filter((d) => [DocType.CUSTOMER_CONTRACT, DocType.CUSTOMER_DPA].includes(d.docType))) {
      const raw = await extractText(doc.filePath, doc.mimeType);
      const customerText = normalizeText(raw);
      await prisma.document.update({ where: { id: doc.id }, data: { extractedText: customerText } });

      const standard = await prisma.document.findFirst({
        where: {
          docType: doc.docType === DocType.CUSTOMER_CONTRACT ? DocType.STANDARD_CONTRACT : DocType.STANDARD_DPA,
        },
        orderBy: { createdAt: 'desc' },
      });
      if (!standard?.extractedText) continue;
      const standardText = normalizeText(standard.extractedText);

      const findings = generateFindings({ customerText, standardText, policies });
      for (const f of findings) {
        await prisma.finding.create({ data: { ...f, dealCaseId: deal.id, documentId: doc.id } });
      }
      summaries.push(`${doc.originalFileName}: ${findings.length} potential deviations detected.`);
    }

    await prisma.dealCase.update({
      where: { id: deal.id },
      data: { status: 'DIFF_READY', diffSummary: summaries.join('\n') || 'No significant differences detected.' },
    });
  } catch (error: any) {
    await prisma.dealCase.update({
      where: { id: deal.id },
      data: { status: 'PROCESSING_FAILED', processingError: error.message },
    });
  }
}
