"use client";

import { createContext, useCallback, useContext, useState } from "react";

export type ToastKind = "success" | "error" | "info";
export interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}
type ShowToast = (message: string, kind?: ToastKind) => void;

// Two contexts, so showing a toast only redraws the toaster and not every page that can show one.
const ShowContext = createContext<ShowToast>(() => {});
const ListContext = createContext<{ toasts: Toast[]; dismiss: (id: number) => void }>({ toasts: [], dismiss: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback<ShowToast>(
    (message, kind = "info") => {
      const id = Date.now() + Math.random();
      setToasts((t) => [...t.slice(-3), { id, message, kind }]);
      setTimeout(() => dismiss(id), kind === "error" ? 6000 : 4000);
    },
    [dismiss],
  );
  return (
    <ShowContext.Provider value={show}>
      <ListContext.Provider value={{ toasts, dismiss }}>{children}</ListContext.Provider>
    </ShowContext.Provider>
  );
}

export const useToast = () => useContext(ShowContext);
export const useToastList = () => useContext(ListContext);
