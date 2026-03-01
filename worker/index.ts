import { prisma } from '../lib/prisma';
import { processCase } from '../lib/case-processing';

async function loop() {
  while (true) {
    const next = await prisma.dealCase.findFirst({ where: { status: 'SUBMITTED' }, orderBy: { createdAt: 'asc' } });
    if (next) {
      console.log('Processing case', next.id);
      await processCase(next.id);
    } else {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

loop().catch((e) => {
  console.error(e);
  process.exit(1);
});
