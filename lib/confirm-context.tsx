"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface Question {
  title: string;
  message?: string;
  /** The button that goes ahead, e.g. "Delete project". */
  confirm: string;
  danger?: boolean;
}

const ConfirmContext = createContext<(q: Question) => Promise<boolean>>(async () => false);

/** `if (await confirm({ title: "Delete it?", confirm: "Delete", danger: true })) …` */
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [asked, setAsked] = useState<(Question & { answer: (yes: boolean) => void }) | null>(null);

  const ask = useCallback((q: Question) => new Promise<boolean>((answer) => setAsked({ ...q, answer })), []);
  const close = (yes: boolean) => {
    asked?.answer(yes);
    setAsked(null);
  };

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      {asked && (
        <Modal title={asked.title} intro={asked.message} onClose={() => close(false)}>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={() => close(false)} data-autofocus>Cancel</Button>
            <Button variant={asked.danger ? "alert" : "acid"} onClick={() => close(true)}>{asked.confirm}</Button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
