import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { newRequestId } from '../utils.js';

const presets = [500, 1000, 2000, 5000];

export default function AddMoney() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const requestId = useRef(newRequestId());

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/wallet/topup', { method: 'POST', body: { amount, requestId: requestId.current } });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      requestId.current = newRequestId();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Add money</h1>
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This is demo money for trying out PayNest. No real payment is made. Max ₹10,000 at a time.</p>
      <div>
        <label className="label" htmlFor="amount">Amount (₹)</label>
        <input id="amount" autoFocus inputMode="decimal" className="input text-3xl font-bold" placeholder="0"
          value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
      </div>
      <div className="flex gap-2">
        {presets.map((p) => (
          <button type="button" key={p} className="btn-outline flex-1 px-2 text-sm" onClick={() => setAmount(String(p))}>₹{p.toLocaleString('en-IN')}</button>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full" disabled={!amount || busy}>{busy ? 'Adding…' : 'Add to wallet'}</button>
    </form>
  );
}
