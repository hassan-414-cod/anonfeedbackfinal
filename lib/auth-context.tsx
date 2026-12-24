"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSession, logOut } from "@/services/account";
import type { Me, Session, User } from "@/types";
import { useToast, type ToastKind } from "./toast-context";

export type { Session, User };

type AuthMode = "login" | "signup";

interface AuthContextType {
  user: User | null;
  userProfile: Me | null;
  loading: boolean;
  /** Names who is looking, for data that differs per person. null until that is known. */
  viewer: string | null;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  authModal: { open: boolean; mode: AuthMode };
  toast: (message: string, kind?: ToastKind) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  viewer: null,
  logout: async () => {},
  refreshProfile: async () => {},
  openAuth: () => {},
  closeAuth: () => {},
  authModal: { open: false, mode: "signup" },
  toast: () => {},
});

// Keeps the same object when nothing changed, so pages don't load their data twice.
const keepIfSame = <T,>(next: T) => (prev: T) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next);

export function AuthProvider({ children, initial }: { children: React.ReactNode; initial?: Session }) {
  const toast = useToast();
  // `initial` is what the server already found out while building the page.
  const [user, setUser] = useState<User | null>(initial?.user ?? null);
  const [userProfile, setUserProfile] = useState<Me | null>(initial?.profile ?? null);
  const [loading, setLoading] = useState(!initial);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: AuthMode }>({ open: false, mode: "signup" });

  const refreshProfile = useCallback(async () => {
    try {
      const me = await getSession();
      setUser(keepIfSame(me.user));
      setUserProfile(keepIfSame(me.profile));
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  }, []);

  useEffect(() => {
    refreshProfile().finally(() => setLoading(false));
  }, [refreshProfile]);

  const logout = useCallback(async () => {
    try {
      await logOut();
      setUser(null);
      setUserProfile(null);
      toast("Logged out.", "info");
    } catch {
      toast("Couldn't log you out. Check your connection and try again.", "error");
    }
  }, [toast]);

  const openAuth = useCallback((mode: AuthMode = "signup") => setAuthModal({ open: true, mode }), []);
  const closeAuth = useCallback(() => setAuthModal((m) => ({ ...m, open: false })), []);

  const value = useMemo(
    () => ({
      user,
      userProfile,
      loading,
      viewer: loading ? null : user?.uid ?? "guest",
      logout,
      refreshProfile,
      openAuth,
      closeAuth,
      authModal,
      toast,
    }),
    [user, userProfile, loading, logout, refreshProfile, openAuth, closeAuth, authModal, toast],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
