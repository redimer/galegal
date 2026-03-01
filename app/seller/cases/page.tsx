import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export default async function SellerCasesPage() {
  const session = await auth();
  if (!session?.user) return <div>Please login.</div>;
  const role = (session.user as any).role;
  const where = role === 'SELLER' ? { sellerId: (session.user as any).id } : {};
  const cases = await prisma.dealCase.findMany({ where, orderBy: { createdAt: 'desc' } });

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-xl font-semibold">Cases</h1>
        {role === 'SELLER' && <Link className="btn" href="/seller/cases/new">New case</Link>}
      </div>
      <div className="card">
        <table className="w-full text-sm">
          <thead><tr><th>Customer</th><th>Status</th><th>Priority</th><th>Created</th></tr></thead>
          <tbody>
          {cases.map((c) => (
            <tr key={c.id} className="border-t"><td><Link href={`/cases/${c.id}`}>{c.customerName}</Link></td><td>{c.status}</td><td>{c.priority}</td><td>{c.createdAt.toISOString().slice(0,10)}</td></tr>
          ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
