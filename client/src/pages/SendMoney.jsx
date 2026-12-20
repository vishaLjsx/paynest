import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import PinInput from '../components/PinInput.jsx';
import { newRequestId, rupees } from '../utils.js';

export default function SendMoney() {
  const [params] = useSearchParams();
  const [step, setStep] = useState('who'); // who -> amount -> pin -> done
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('Other');
  const [categories, setCategories] = useState([]);
  const [pin, setPin] = useState('');
  const [balance, setBalance] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const requestId = useRef(newRequestId());

  useEffect(() => {
    api('/wallet/categories').then(setCategories).catch(() => {});
    api('/wallet').then((w) => setBalance(w.balance)).catch(() => {});
    const to = params.get('to');
    if (to) api(`/users/search?q=${encodeURIComponent(to)}`).then((r) => {
      const match = r.find((u) => u.handle === to);
      if (match) { setRecipient(match); setStep('amount'); }
    });
  }, [params]);

  useEffect(() => {
    if (step !== 'who') return;
    const q = query.replace(/@paynest$/i, '').trim();
    if (q.length < 2) return setResults([]);
    const timer = setTimeout(() => api(`/users/search?q=${encodeURIComponent(q)}`).then(setResults).catch(() => {}), 250);
    return () => clearTimeout(timer);
  }, [query, step]);

  const pay = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api('/wallet/transfer', {
        method: 'POST',
        body: { to: recipient.handle, amount, note, category, pin, requestId: requestId.current },
      });
      setReceipt(res);
      setStep('done');
    } catch (err) {
      setError(err.message);
      setPin('');
      // Wrong PIN can be retried with the same requestId; other failures start a new one
      if (!/PIN/i.test(err.message)) requestId.current = newRequestId();
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStep('who'); setRecipient(null); setAmount(''); setNote(''); setPin(''); setQuery(''); setError('');
    requestId.current = newRequestId();
    api('/wallet').then((w) => setBalance(w.balance));
  };

  const amountPaise = Math.round(Number(amount) * 100);
  const amountValid = /^\d+(\.\d{1,2})?$/.test(amount) && amountPaise > 0;

  if (step === 'done') {
    return (
      <div className="card mx-auto max-w-md space-y-4 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600">✓</div>
        <h1 className="text-2xl font-bold">{rupees(receipt.amount)} sent!</h1>
        <p className="text-slate-600">to {receipt.counterparty.name} ({receipt.counterparty.handle}@paynest)</p>
        {receipt.note && <p className="text-slate-500">“{receipt.note}”</p>}
        <p className="text-xs text-slate-400">Transaction ID: {receipt.id}</p>
        <div className="flex gap-3">
          <button className="btn-outline flex-1" onClick={reset}>Send again</button>
          <Link to="/dashboard" className="btn-primary flex-1">Done</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-3xl font-bold">Send money</h1>
      {balance != null && <p className="text-sm text-slate-500">Available: <b>{rupees(balance)}</b></p>}

      {step === 'who' && (
        <div className="card space-y-3">
          <label className="label" htmlFor="who">Who are you paying?</label>
          <input id="who" autoFocus className="input" placeholder="Name or PayNest ID" value={query} onChange={(e) => setQuery(e.target.value)} />
          <ul className="divide-y divide-slate-100">
            {results.map((u) => (
              <li key={u.id}>
                <button className="flex w-full items-center gap-3 py-2 text-left hover:bg-slate-50" onClick={() => { setRecipient(u); setStep('amount'); }}>
                  <Avatar name={u.name} />
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-sm text-slate-500">{u.handle}@paynest</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
          {query.length >= 2 && results.length === 0 && <p className="text-sm text-slate-500">No users found.</p>}
        </div>
      )}

      {recipient && step !== 'who' && (
        <div className="card flex items-center gap-3">
          <Avatar name={recipient.name} />
          <div className="flex-1">
            <p className="font-medium">{recipient.name}</p>
            <p className="text-sm text-slate-500">{recipient.handle}@paynest</p>
          </div>
          <button className="text-sm text-indigo-700" onClick={reset}>Change</button>
        </div>
      )}

      {step === 'amount' && (
        <form className="card space-y-4" onSubmit={(e) => { e.preventDefault(); if (amountValid) setStep('pin'); }}>
          <div>
            <label className="label" htmlFor="amount">Amount (₹)</label>
            <input id="amount" autoFocus inputMode="decimal" className="input text-3xl font-bold" placeholder="0"
              value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
            {balance != null && amountValid && amountPaise > balance && <p className="mt-1 text-sm text-red-600">More than your balance</p>}
          </div>
          <div>
            <label className="label" htmlFor="note">What's it for? (optional)</label>
            <input id="note" className="input" maxLength={100} placeholder="Dinner, rent, tickets…" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button type="button" key={c} onClick={() => setCategory(c)}
                className={`rounded-full border px-3 py-1 text-sm ${category === c ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                {c}
              </button>
            ))}
          </div>
          <button className="btn-primary w-full" disabled={!amountValid || (balance != null && amountPaise > balance)}>Continue</button>
        </form>
      )}

      {step === 'pin' && (
        <form className="card space-y-4 text-center" onSubmit={pay}>
          <p className="text-slate-600">Paying</p>
          <p className="text-4xl font-bold">{rupees(amountPaise)}</p>
          <label className="label" htmlFor="pin">Enter your 4-digit PIN</label>
          <div className="flex justify-center"><PinInput value={pin} onChange={setPin} autoFocus /></div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button type="button" className="btn-outline flex-1" onClick={() => { setStep('amount'); setError(''); }}>Back</button>
            <button className="btn-primary flex-1" disabled={pin.length !== 4 || busy}>{busy ? 'Paying…' : 'Pay now'}</button>
          </div>
        </form>
      )}
    </div>
  );
}
