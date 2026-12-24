"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { REPORT_REASONS } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { sendReport } from "@/services/community";
import type { ReportReason, ReportTarget } from "@/types";

export interface Reported {
  type: ReportTarget;
  id: string;
  projectId?: string;
}

const NAME: Record<ReportTarget, string> = { project: "project", feedback: "comment", message: "message", direct_message: "message" };

/** Report a project, comment or message to the moderators. */
export default function ReportDialog({ target, onClose }: { target: Reported; onClose: () => void }) {
  const toast = useToast();
  const [reason, setReason] = useState<ReportReason>("Spam");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await sendReport({ target_type: target.type, target_id: target.id, project_id: target.projectId, reason });
      toast("Report sent. Thanks for keeping this place clean.", "success");
      onClose();
    } catch (err) {
      toast(errorMessage(err, "Couldn't send the report."), "error");
      setBusy(false);
    }
  };

  return (
    <Modal title={`Report this ${NAME[target.type]}`} intro="Moderators will look at it. The person won't know who reported it." onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Reason" className="mb-6">
          {(id) => (
            <select id={id} data-autofocus value={reason} onChange={(e) => setReason(e.target.value as ReportReason)} className="field">
              {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          )}
        </Field>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="alert" loading={busy}>Send report</Button>
        </div>
      </form>
    </Modal>
  );
}
