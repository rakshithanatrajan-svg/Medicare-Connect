import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mc_token');
    if (token) {
      authAPI.me().then(u => { setUser(u); setLoading(false); }).catch(() => {
        localStorage.removeItem('mc_token');
        setLoading(false);
      });
    } else setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user } = await authAPI.login({ email, password });
    localStorage.setItem('mc_token', token);
    setUser(user);
    return user;
  }, []);

  const register = useCallback(async (data) => {
    const { token, user } = await authAPI.register(data);
    localStorage.setItem('mc_token', token);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mc_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
