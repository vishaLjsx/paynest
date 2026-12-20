import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PinInput from '../components/PinInput.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', handle: '', password: '' });
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (pin.length !== 4) return setError('Choose a 4-digit PIN');
    setBusy(true);
    try {
      await register({ ...form, pin });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label, type = 'text', extra = {}) => (
    <div>
      <label className="label" htmlFor={key}>{label}</label>
      <input id={key} type={type} required className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...extra} />
    </div>
  );

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Create your wallet</h1>
      {field('name', 'Full name')}
      {field('email', 'Email', 'email')}
      <div>
        <label className="label" htmlFor="handle">PayNest ID</label>
        <div className="flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
          <input
            id="handle" required className="w-full rounded-xl px-3 py-2.5 outline-none" placeholder="yourname"
            value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, '') })}
          />
          <span className="pr-3 text-slate-400">@paynest</span>
        </div>
        <p className="mt-1 text-xs text-slate-500">People send you money using this ID.</p>
      </div>
      {field('password', 'Password (min 6 characters)', 'password')}
      <div>
        <label className="label" htmlFor="pin">4-digit payment PIN</label>
        <PinInput value={pin} onChange={setPin} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating wallet…' : 'Sign up & get ₹1,000'}</button>
      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link to="/login" className="font-medium text-indigo-700">Log in</Link>
      </p>
    </form>
  );
}
