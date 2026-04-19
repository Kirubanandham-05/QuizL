import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('quiz_token'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get(`${API}/auth/me`)
        .then(r => setUser(r.data.user))
        .catch(() => { localStorage.removeItem('quiz_token'); setToken(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const r = await axios.post(`${API}/auth/login`, { email, password });
    const { token: t, user: u } = r.data;
    localStorage.setItem('quiz_token', t);
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t); setUser(u);
    return u;
  };

  const signup = async (username, email, password) => {
    const r = await axios.post(`${API}/auth/signup`, { username, email, password });
    const { token: t, user: u } = r.data;
    localStorage.setItem('quiz_token', t);
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t); setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('quiz_token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null); setUser(null);
  };

  const refreshUser = async () => {
    const r = await axios.get(`${API}/auth/me`);
    setUser(r.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, API }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
