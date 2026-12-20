import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('paynest_token')) return setLoading(false);
    api('/auth/me')
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem('paynest_token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user }) => {
    localStorage.setItem('paynest_token', token);
    setUser(user);
    return user;
  };

  const login = (login, password) => api('/auth/login', { method: 'POST', body: { login, password } }).then(saveSession);
  const register = (payload) => api('/auth/register', { method: 'POST', body: payload }).then(saveSession);
  const logout = () => {
    localStorage.removeItem('paynest_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
