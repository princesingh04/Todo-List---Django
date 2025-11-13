import React, { createContext, useEffect, useState } from "react";
import { authAPI, tokenStorage } from "../api/apiClient";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const tokens = tokenStorage.get();
    if (tokens?.access) {
      // attempt to fetch current user
      authAPI.me().then((res) => {
        setUser(res.data);
      }).catch(() => {
        // could be expired; we leave user null
        tokenStorage.remove();
      }).finally(() => setLoadingAuth(false));
    } else {
      setLoadingAuth(false);
    }
  }, []);

  const login = async (username, password) => {
    const res = await authAPI.login({ username, password });
    tokenStorage.save(res.data);
    const me = await authAPI.me();
    setUser(me.data);
    return me.data;
  };

  const register = async (username, email, password) => {
    const res = await authAPI.register({ username, email, password });
    return res.data;
  };

  const logout = () => {
    tokenStorage.remove();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
