import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import TxnRow from '../components/TxnRow.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'sent', label: 'Sent' },
  { key: 'received', label: 'Received' },
  { key: 'topup', label: 'Added' },
];

export default function Transactions() {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams({ filter, page, ...(search && { q: search }) });
    api(`/wallet/transactions?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [filter, page, search]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Transaction history</h1>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q.trim()); }}>
        <input className="input" placeholder="Search by person or note…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary">Search</button>
      </form>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => { setFilter(f.key); setPage(1); }}
            className={`rounded-full border px-3 py-1 text-sm ${filter === f.key ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      <section className="card">
        {!data ? (
          <p className="text-slate-500">Loading…</p>
        ) : data.items.length === 0 ? (
          <p className="text-slate-500">No transactions found.</p>
        ) : (
          <ul className="divide-y divide-slate-100">{data.items.map((t) => <TxnRow key={t.id} t={t} />)}</ul>
        )}
      </section>

      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button className="btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span className="text-sm text-slate-600">Page {data.page} of {data.pages}</span>
          <button className="btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
