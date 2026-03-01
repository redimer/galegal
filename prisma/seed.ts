import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';

async function main() {
  const pw = await bcrypt.hash('devpass', 10);
  await prisma.user.upsert({ where: { email: 'seller1@example.com' }, update: {}, create: { email: 'seller1@example.com', name: 'Seller One', role: 'SELLER', passwordHash: pw } });
  await prisma.user.upsert({ where: { email: 'manager1@example.com' }, update: {}, create: { email: 'manager1@example.com', name: 'Manager One', role: 'MANAGER', passwordHash: pw } });
  await prisma.user.upsert({ where: { email: 'reviewer1@example.com' }, update: {}, create: { email: 'reviewer1@example.com', name: 'Reviewer One', role: 'REVIEWER', passwordHash: pw } });

  await prisma.policy.deleteMany();
  const policySeeds = Array.from({ length: 25 }).map((_, i) => ({
    clauseKey: ['liability_cap','indemnity','governing_law','term_termination','data_transfer','security_measures','subprocessors','warranty_disclaimer','confidentiality','audit_rights'][i%10],
    title: `Policy ${i + 1}`,
    description: `Policy description ${i + 1}`,
    allowedPositions: 'Standard preferred position',
    redLines: 'No uncapped liability, no broad indemnity.',
    fallbackLanguage: 'We can align to our standard language with mutual obligations and reasonable limits.',
    defaultRisk: i % 3 === 0 ? 'HIGH' : i % 3 === 1 ? 'MEDIUM' : 'LOW',
  }));
  for (const p of policySeeds) {
    await prisma.policy.create({ data: p });
  }

  await prisma.document.deleteMany({ where: { dealCaseId: null } });
  await prisma.document.createMany({
    data: [
      {
        docType: 'STANDARD_CONTRACT',
        versionTag: '2024-04',
        filePath: '/data/uploads/standard-contract.txt',
        mimeType: 'text/plain',
        originalFileName: 'standard-contract.txt',
        extractedText: `1. Liability. Each party's aggregate liability shall be capped to fees paid in 12 months.\n2. Indemnity. Vendor indemnifies for IP infringement only.\n3. Governing Law. Laws of Germany apply.\n4. Term and Termination. Initial term one year with 30-day notice.\n5. Warranty Disclaimer. Except as expressly stated, no implied warranties.`,
      },
      {
        docType: 'STANDARD_DPA',
        versionTag: '2024-04',
        filePath: '/data/uploads/standard-dpa.txt',
        mimeType: 'text/plain',
        originalFileName: 'standard-dpa.txt',
        extractedText: `1. Data Transfer. SCCs govern cross-border transfers.\n2. Security Measures. Appropriate technical and organizational measures are maintained.\n3. Subprocessors. Prior notice and objection mechanism apply.\n4. Audit Rights. One audit per year with notice.`,
      },
    ],
  });

  console.log('seed complete');
}

main().finally(() => prisma.$disconnect());
