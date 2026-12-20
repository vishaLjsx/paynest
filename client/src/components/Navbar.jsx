import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3">
        <Link to={user ? '/dashboard' : '/'} className="mr-auto flex items-center gap-2 text-xl font-bold text-indigo-700">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">₹</span>
          PayNest
        </Link>
        {user ? (
          <>
            <NavLink to="/dashboard" className={linkClass}>Home</NavLink>
            <NavLink to="/send" className={linkClass}>Send</NavLink>
            <NavLink to="/transactions" className={linkClass}>History</NavLink>
            <button className="btn-outline ml-2 py-1.5 text-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <Link to="/register" className="btn-primary py-1.5 text-sm">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
}
