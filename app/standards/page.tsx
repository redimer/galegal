import { prisma } from '@/lib/prisma';

export default async function StandardsPage() {
  const standards = await prisma.document.findMany({ where: { dealCaseId: null }, orderBy: { createdAt: 'desc' } });
  return <div className="space-y-4"><h1 className="text-xl font-semibold">Standard Templates</h1>
    {standards.map(s=><div className="card" key={s.id}><h2 className="font-semibold">{s.docType} {s.versionTag}</h2><pre className="whitespace-pre-wrap text-xs mt-2">{s.extractedText?.slice(0,1500)}</pre></div>)}
  </div>;
}
