"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { deleteAccount } from "@/services/account";

const WORD = "DELETE";

export default function DeleteAccountDialog({ onDeleted, onClose }: { onDeleted: () => void; onClose: () => void }) {
  const toast = useToast();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typed.trim().toUpperCase() !== WORD) return setError(`Type ${WORD} to go ahead.`);
    setError("");
    setBusy(true);
    try {
      await deleteAccount();
      toast("Your account was deleted.", "success");
      onClose();
      onDeleted();
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete your account."));
      setBusy(false);
    }
  };

  return (
    <Modal title="Delete your account?" intro="You lose your profile, your projects and your access. There is no way back." onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label={`Type ${WORD} to confirm`}>
          {(id) => <input id={id} data-autofocus autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className="field mono" />}
        </Field>
        <Alert>{error}</Alert>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="alert" loading={busy}>Delete my account</Button>
        </div>
      </form>
    </Modal>
  );
}
