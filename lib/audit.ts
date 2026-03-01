import { prisma } from './prisma';

export async function logAudit(dealCaseId: string, actorId: string | null, action: string, metadata: any = {}) {
  await prisma.auditLog.create({
    data: { dealCaseId, actorId, action, metadata },
  });
}
