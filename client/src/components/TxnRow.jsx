import Avatar from './Avatar.jsx';
import { rupees, timeAgo } from '../utils.js';

export default function TxnRow({ t }) {
  const incoming = t.direction === 'in';
  const title = t.type === 'topup' ? t.note || 'Added to wallet' : incoming ? `From ${t.counterparty.name}` : `To ${t.counterparty.name}`;
  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar name={t.type === 'topup' ? '+ ' : t.counterparty.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        <p className="truncate text-sm text-slate-500">
          {t.type === 'transfer' && t.note ? `${t.note} · ` : ''}
          {t.type === 'transfer' && <span className="rounded bg-slate-100 px-1.5 text-xs">{t.category}</span>} {timeAgo(t.createdAt)}
        </p>
      </div>
      <p className={`font-semibold ${incoming ? 'text-emerald-600' : 'text-slate-800'}`}>
        {incoming ? '+' : '−'}{rupees(t.amount)}
      </p>
    </li>
  );
}
