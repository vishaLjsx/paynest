import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import TxnRow from '../components/TxnRow.jsx';
import Avatar from '../components/Avatar.jsx';
import { rupees } from '../utils.js';

const barColors = ['bg-indigo-500', 'bg-violet-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-slate-400'];

export default function Dashboard() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [recent, setRecent] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([api('/wallet'), api('/wallet/transactions?limit=5'), api('/users/recent')])
      .then(([w, t, c]) => { setWallet(w); setRecent(t.items); setContacts(c); })
      .catch((e) => setError(e.message));
  }, []);

  const copyId = () => {
    navigator.clipboard?.writeText(`${user.handle}@paynest`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!wallet) return <p className="text-slate-500">{error || 'Loading…'}</p>;
  const spent = wallet.month.sent;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-5">
        <section className="space-y-5 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-lg md:col-span-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-indigo-100">Hi {user.name.split(' ')[0]}, your balance</p>
              <p className="mt-1 text-4xl font-bold">{rupees(wallet.balance)}</p>
            </div>
            <button onClick={copyId} className="rounded-lg bg-white/15 px-3 py-1.5 text-sm hover:bg-white/25">
              {copied ? 'Copied ✓' : `${user.handle}@paynest`}
            </button>
          </div>
          <div className="flex gap-3">
            <Link to="/send" className="btn flex-1 bg-white text-indigo-700 hover:bg-indigo-50">↗ Send</Link>
            <Link to="/add" className="btn flex-1 border border-white/40 hover:bg-white/10">＋ Add money</Link>
          </div>
        </section>

        <section className="card space-y-3 md:col-span-2">
          <h2 className="font-semibold">This month</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xs text-emerald-700">Received</p>
              <p className="text-lg font-bold text-emerald-700">{rupees(wallet.month.received)}</p>
            </div>
            <div className="rounded-xl bg-rose-50 p-3">
              <p className="text-xs text-rose-700">Spent</p>
              <p className="text-lg font-bold text-rose-700">{rupees(spent)}</p>
            </div>
          </div>
          {spent > 0 && (
            <>
              <div className="flex h-2 overflow-hidden rounded-full bg-slate-100">
                {wallet.month.byCategory.map((c, i) => (
                  <div key={c.category} className={barColors[i % barColors.length]} style={{ width: `${(c.total / spent) * 100}%` }} />
                ))}
              </div>
              <ul className="space-y-1 text-sm">
                {wallet.month.byCategory.map((c, i) => (
                  <li key={c.category} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${barColors[i % barColors.length]}`} />
                    <span className="flex-1 text-slate-600">{c.category}</span>
                    <span className="font-medium">{rupees(c.total)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {contacts.length > 0 && (
        <section className="card">
          <h2 className="mb-3 font-semibold">Pay again</h2>
          <div className="flex gap-4 overflow-x-auto">
            {contacts.map((c) => (
              <Link key={c.id} to={`/send?to=${c.handle}`} className="flex w-16 flex-col items-center gap-1 text-center">
                <Avatar name={c.name} size="h-12 w-12" />
                <span className="w-full truncate text-xs text-slate-600">{c.name.split(' ')[0]}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent activity</h2>
          <Link to="/transactions" className="text-sm font-medium text-indigo-700">See all →</Link>
        </div>
        {recent.length ? (
          <ul className="divide-y divide-slate-100">{recent.map((t) => <TxnRow key={t.id} t={t} />)}</ul>
        ) : (
          <p className="py-4 text-slate-500">No transactions yet.</p>
        )}
      </section>
    </div>
  );
}
