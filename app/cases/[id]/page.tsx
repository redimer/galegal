import { notFound } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { FindingActions, StatusActions } from '@/components/CaseActions';

export default async function CaseDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const user = session?.user as any;
  if (!user) return <div>Unauthorized</div>;

  const deal = await prisma.dealCase.findUnique({
    where: { id: params.id },
    include: {
      seller: true,
      assignedTo: true,
      documents: true,
      findings: { include: { policy: true, comments: { include: { author: true } } } },
      audits: { include: { actor: true }, orderBy: { createdAt: 'desc' } },
    },
  });
  if (!deal) return notFound();

  const allowed = user.role === 'MANAGER' || user.role === 'REVIEWER' || deal.sellerId === user.id;
  if (!allowed) return <div>Forbidden</div>;

  return <div className="space-y-4">
    <h1 className="text-xl font-semibold">Case: {deal.customerName}</h1>
    <div className="card">
      <p>Status: {deal.status}</p>
      <p>Priority: {deal.priority}</p>
      <p>Seller: {deal.seller.name}</p>
      <p>Assigned: {deal.assignedTo?.name || '-'}</p>
      <p>Summary:</p>
      <pre className="text-sm whitespace-pre-wrap">{deal.diffSummary}</pre>
      {user.role === 'REVIEWER' && <StatusActions caseId={deal.id} />}
      <Link className="btn inline-block mt-2" href={`/api/cases/${deal.id}/export`}>Export feedback markdown</Link>
    </div>

    <div className="card">
      <h2 className="font-semibold mb-2">Documents</h2>
      {deal.documents.map((d) => <details key={d.id} className="border-b py-2"><summary>{d.docType}: {d.originalFileName}</summary><pre className="text-xs whitespace-pre-wrap">{d.extractedText?.slice(0,2000) || 'Not extracted yet'}</pre></details>)}
    </div>

    <div className="space-y-3">
      {deal.findings.map((f) => (
        <div key={f.id} className="card">
          <h3 className="font-semibold">{f.clauseKey} — {f.riskLevel}</h3>
          <p>{f.summary}</p>
          <p className="text-xs mt-2"><strong>Policy:</strong> {f.policy.id}</p>
          <p className="text-xs"><strong>Customer excerpt:</strong> {f.customerExcerpt}</p>
          <p className="text-xs"><strong>Standard excerpt:</strong> {f.standardExcerpt}</p>
          <p className="text-xs"><strong>Suggested response:</strong> {f.suggestedResponse}</p>
          <p className="text-xs">Addressed: {String(f.addressed)}</p>
          {user.role === 'REVIEWER' && <FindingActions findingId={f.id} />}
          <ul className="text-xs mt-2">{f.comments.map((c) => <li key={c.id}>- {c.author.name}: {c.text}</li>)}</ul>
        </div>
      ))}
    </div>

    <div className="card">
      <h2 className="font-semibold">Audit Log</h2>
      {deal.audits.map((a) => <div key={a.id} className="text-xs border-b py-1">{a.createdAt.toISOString()} - {a.action} by {a.actor?.name || 'system'}</div>)}
    </div>
  </div>;
}
