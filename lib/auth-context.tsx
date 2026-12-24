"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api } from "./api";

export interface User {
  uid: string;
  email: string | null;
  role?: "user" | "moderator" | "admin";
}

export type Session = { user: User | null; profile: any | null };

type AuthMode = "login" | "signup";
type ToastKind = "success" | "error" | "info";

interface AuthContextType {
  user: User | null;
  userProfile: any | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  authModal: { open: boolean; mode: AuthMode };
  toast: (message: string, kind?: ToastKind) => void;
  toasts: { id: number; message: string; kind: ToastKind }[];
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  logout: async () => {},
  refreshProfile: async () => {},
  openAuth: () => {},
  closeAuth: () => {},
  authModal: { open: false, mode: "signup" },
  toast: () => {},
  toasts: [],
});

// Keeps the same object when nothing changed, so pages don't load their data twice.
const keepIfSame = <T,>(next: T) => (prev: T) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next);

export function AuthProvider({ children, initial }: { children: React.ReactNode; initial?: Session }) {
  // `initial` is what the server already found out while building the page.
  const [user, setUser] = useState<User | null>(initial?.user ?? null);
  const [userProfile, setUserProfile] = useState<any | null>(initial?.profile ?? null);
  const [loading, setLoading] = useState(!initial);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: AuthMode }>(
    { open: false, mode: "signup" },
  );
  const [toasts, setToasts] = useState<
    { id: number; message: string; kind: ToastKind }[]
  >([]);

  const toast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const me = await api<Session>("/me");
      setUser(keepIfSame(me.user));
      setUserProfile(keepIfSame(me.profile));
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  }, []);

  useEffect(() => {
    refreshProfile().finally(() => setLoading(false));
  }, [refreshProfile]);

  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    setUserProfile(null);
    toast("Logged out.", "info");
  };

  const openAuth = (mode: AuthMode = "signup") =>
    setAuthModal({ open: true, mode });
  const closeAuth = () => setAuthModal((m) => ({ ...m, open: false }));

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        logout,
        refreshProfile,
        openAuth,
        closeAuth,
        authModal,
        toast,
        toasts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
