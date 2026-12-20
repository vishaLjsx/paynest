import { initials } from '../utils.js';

const colors = ['bg-indigo-100 text-indigo-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-sky-100 text-sky-700'];

export default function Avatar({ name = '?', size = 'h-10 w-10' }) {
  const color = colors[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % colors.length];
  return <div className={`grid shrink-0 place-items-center rounded-full font-semibold ${size} ${color}`}>{initials(name) || '₹'}</div>;
}
