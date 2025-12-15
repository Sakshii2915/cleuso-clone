import React, { createContext, useContext, useEffect, useState } from "react";
import { ApiUser, api, AuthResponse } from "./api";

interface AuthContextValue {
  user: ApiUser | null;
  token: string | null;
  loading: boolean;
  loginWithResponse: (resp: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("clueso-auth");
    if (!stored) {
      setLoading(false);
      return;
    }
    const parsed = JSON.parse(stored) as { token: string };
    api
      .me(parsed.token)
      .then((me) => {
        setToken(parsed.token);
        setUser(me);
      })
      .catch(() => {
        localStorage.removeItem("clueso-auth");
      })
      .finally(() => setLoading(false));
  }, []);

  const loginWithResponse = (resp: AuthResponse) => {
    setUser(resp.user);
    setToken(resp.token);
    localStorage.setItem("clueso-auth", JSON.stringify({ token: resp.token }));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("clueso-auth");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, loginWithResponse, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}


