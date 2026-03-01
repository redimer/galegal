import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ManagerActions } from '@/components/CaseActions';

export default async function ManagerQueuePage() {
  const session = await auth();
  if ((session?.user as any)?.role !== 'MANAGER') return <div>Forbidden</div>;
  const cases = await prisma.dealCase.findMany({ include: { seller: true, assignedTo: true, findings: true }, orderBy: [{ deadline: 'asc' }, { createdAt: 'desc' }] });
  const reviewers = await prisma.user.findMany({ where: { role: 'REVIEWER' } });

  return <div className="space-y-4">
    <h1 className="text-xl font-semibold">Manager Queue</h1>
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr><th>Customer</th><th>Seller</th><th>Deal</th><th>Deadline</th><th>Status</th><th>Priority</th><th>Assigned</th><th>Risk</th><th>Actions</th></tr></thead>
        <tbody>{cases.map(c=>{
          const maxRisk = c.findings.some(f=>f.riskLevel==='HIGH')?'HIGH':c.findings.some(f=>f.riskLevel==='MEDIUM')?'MEDIUM':'LOW';
          return <tr key={c.id} className="border-t"><td><Link href={`/cases/${c.id}`}>{c.customerName}</Link></td><td>{c.seller.name}</td><td>{c.dealSizeAmount||'-'} {c.dealSizeCurrency}</td><td>{c.deadline?.toISOString().slice(0,10)||'-'}</td><td>{c.status}</td><td>{c.priority}</td><td>{c.assignedTo?.name||'-'}</td><td>{maxRisk}</td><td><ManagerActions caseId={c.id} reviewers={reviewers} /></td></tr>;
        })}</tbody>
      </table>
    </div>
  </div>;
}
