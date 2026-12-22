"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, ensureCsrfCookie } from "@/lib/api-client";
import type { User, UserRole } from "@/types/api";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (identifier: string, password: string, remember?: boolean) => Promise<User>;
  register: (payload: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    password_confirmation: string;
    grade_id: number;
    governorate?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<User>("/auth/me");
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<User>("/auth/me")
      .then((res) => {
        if (active) setUser(res.data);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (identifier: string, password: string, remember = false) => {
    await ensureCsrfCookie();
    const res = await apiRequest<User>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password, remember }),
    });
    setUser(res.data);
    return res.data;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email?: string;
      phone?: string;
      password: string;
      password_confirmation: string;
      grade_id: number;
      governorate?: string;
    }) => {
      await ensureCsrfCookie();
      const res = await apiRequest<User>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setUser(res.data);
      return res.data;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest<null>("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  const hasRole = useCallback(
    (role: UserRole) => Boolean(user?.roles?.includes(role)),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, login, register, logout, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
