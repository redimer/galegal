import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export default async function ReviewerAssignedPage() {
  const session = await auth();
  const user = session?.user as any;
  if (user?.role !== 'REVIEWER') return <div>Forbidden</div>;
  const cases = await prisma.dealCase.findMany({ where: { OR: [{ assignedToId: user.id }, { status: 'DIFF_READY' }] }, orderBy: { createdAt: 'desc' } });

  return <div className="space-y-4"><h1 className="text-xl font-semibold">Assigned Cases</h1><div className="card">
    {cases.map(c=><div key={c.id} className="border-b py-2"><Link href={`/cases/${c.id}`}>{c.customerName}</Link> — {c.status}</div>)}
  </div></div>;
}
