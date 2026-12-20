import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SendMoney from './pages/SendMoney.jsx';
import AddMoney from './pages/AddMoney.jsx';
import Transactions from './pages/Transactions.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Routes>
          <Route path="/" element={<Public><Landing /></Public>} />
          <Route path="/login" element={<Public><Login /></Public>} />
          <Route path="/register" element={<Public><Register /></Public>} />
          <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
          <Route path="/send" element={<Private><SendMoney /></Private>} />
          <Route path="/add" element={<Private><AddMoney /></Private>} />
          <Route path="/transactions" element={<Private><Transactions /></Private>} />
          <Route path="*" element={<p className="text-center text-slate-500">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} PayNest · Demo app, no real money is moved
      </footer>
    </div>
  );
}
