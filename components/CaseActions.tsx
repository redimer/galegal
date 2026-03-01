'use client';

import { useState } from 'react';

export function ManagerActions({ caseId, reviewers }: { caseId: string; reviewers: { id: string; name: string }[] }) {
  const [reviewerId, setReviewerId] = useState(reviewers[0]?.id || '');
  return (
    <div className="flex gap-2 items-center">
      <select className="input" onChange={(e)=>fetch(`/api/cases/${caseId}/priority`,{method:'POST',body:JSON.stringify({priority:e.target.value})})}>
        <option>P2</option><option>P1</option><option>P0</option>
      </select>
      <select className="input" value={reviewerId} onChange={(e)=>setReviewerId(e.target.value)}>
        {reviewers.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
      </select>
      <button className="btn" onClick={()=>fetch(`/api/cases/${caseId}/assign`,{method:'POST',body:JSON.stringify({reviewerId})})}>Assign</button>
    </div>
  );
}

export function FindingActions({ findingId }: { findingId: string }) {
  const [comment, setComment] = useState('');
  return <div className="space-y-2">
    <textarea className="input" value={comment} onChange={(e)=>setComment(e.target.value)} placeholder="Add comment" />
    <div className="flex gap-2">
      <button className="btn" onClick={()=>fetch(`/api/findings/${findingId}/comment`,{method:'POST',body:JSON.stringify({text:comment})})}>Comment</button>
      <button className="btn" onClick={()=>fetch(`/api/findings/${findingId}/address`,{method:'POST',body:JSON.stringify({addressed:true})})}>Mark addressed</button>
    </div>
  </div>;
}

export function StatusActions({ caseId }: { caseId: string }) {
  return <select className="input max-w-xs" onChange={(e)=>fetch(`/api/cases/${caseId}/status`,{method:'POST',body:JSON.stringify({status:e.target.value})})}>
    <option value="IN_REVIEW">in_review</option>
    <option value="FEEDBACK_SENT">feedback_sent</option>
    <option value="CLOSED">closed</option>
  </select>;
}
