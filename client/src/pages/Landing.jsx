import { Link } from 'react-router-dom';

const features = [
  { icon: '⚡', title: 'Instant transfers', text: 'Send money to anyone with their PayNest ID in seconds.' },
  { icon: '🔒', title: 'PIN protected', text: 'Every payment needs your 4-digit PIN. Too many wrong tries locks payments.' },
  { icon: '📊', title: 'Know your spending', text: 'Tag payments by category and see where your money goes each month.' },
];

export default function Landing() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="space-y-5">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">Get ₹1,000 demo money on sign-up</span>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">Money moves at the speed of a message.</h1>
          <p className="text-lg text-slate-600">PayNest is a simple digital wallet. Split bills, pay friends and track every rupee, all in one place.</p>
          <div className="flex gap-3">
            <Link to="/register" className="btn-primary">Create free account</Link>
            <Link to="/login" className="btn-outline">Log in</Link>
          </div>
        </div>
        <div className="flex justify-center">
          <div className="w-80 space-y-4 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white shadow-2xl">
            <p className="text-sm text-indigo-100">Wallet balance</p>
            <p className="text-4xl font-bold">₹12,450</p>
            <div className="space-y-2 rounded-2xl bg-white/10 p-3 text-sm">
              <div className="flex justify-between"><span>From Diya · Pizza 🍕</span><span className="text-emerald-300">+₹450</span></div>
              <div className="flex justify-between"><span>To Kabir · Cab</span><span>−₹1,200</span></div>
              <div className="flex justify-between"><span>From Meera · Movie</span><span className="text-emerald-300">+₹300</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card">
            <div className="mb-3 text-3xl">{f.icon}</div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="text-sm text-slate-600">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
