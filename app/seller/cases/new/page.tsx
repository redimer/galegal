'use client';

import { useRouter } from 'next/navigation';

export default function NewCasePage() {
  const router = useRouter();
  return (
    <div className="card max-w-2xl">
      <h1 className="text-xl font-semibold mb-4">New Case Intake</h1>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget as HTMLFormElement);
          const res = await fetch('/api/cases', { method: 'POST', body: form });
          if (res.ok) {
            const json = await res.json();
            router.push(`/cases/${json.id}`);
          }
        }}
      >
        <input name="customer_name" className="input" required placeholder="Customer name" />
        <input name="deal_size_amount" type="number" className="input" placeholder="Deal size" />
        <input name="deal_size_currency" className="input" defaultValue="EUR" />
        <input name="deadline" type="date" className="input" />
        <label className="block">Customer Contract <input name="customer_contract" type="file" accept=".pdf,.docx" className="input" /></label>
        <label className="block">Customer DPA <input name="customer_dpa" type="file" accept=".pdf,.docx" className="input" /></label>
        <button className="btn" type="submit">Create Case</button>
      </form>
    </div>
  );
}
