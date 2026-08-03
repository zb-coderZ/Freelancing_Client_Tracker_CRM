import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, getProfile } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('fct_token');
    const storedUser = localStorage.getItem('fct_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      getProfile()
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('fct_user', JSON.stringify(res.data));
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const persistSession = (data) => {
    localStorage.setItem('fct_token', data.access_token);
    localStorage.setItem('fct_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    persistSession(res.data);
    return res.data;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    persistSession(res.data);
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('fct_token');
    localStorage.removeItem('fct_user');
    setUser(null);
  }, []);

  const updateUser = useCallback((newUser) => {
    setUser(newUser);
    localStorage.setItem('fct_user', JSON.stringify(newUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
