"use client";

import { useState } from "react";
import { ArrowBigDown, ArrowBigUp, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Fields";
import { useToast } from "@/lib/toast-context";
import { errorMessage } from "@/lib/format";
import { cn } from "@/lib/utils";
import { postFeedback } from "@/services/projects";
import type { Feedback, Vote } from "@/types";

const MIN = 20;
const VOTES: { value: Vote; label: string; icon: LucideIcon; on: string; off: string }[] = [
  { value: "up", label: "Good", icon: ArrowBigUp, on: "bg-acid text-on-acid border-acid", off: "hover:border-acid" },
  { value: "down", label: "Needs work", icon: ArrowBigDown, on: "bg-alert text-white border-alert", off: "hover:border-alert" },
];
const QUESTIONS = [
  { key: "whats_good", label: "What's good about this?", placeholder: "e.g. The layout is very intentional…" },
  { key: "whats_improvable", label: "What could be improved?", placeholder: "e.g. Navigation is hard to find…" },
  { key: "suggested_next_step", label: "Suggested next step", placeholder: "e.g. Move the menu to the top right." },
] as const;
const EMPTY = { whats_good: "", whats_improvable: "", suggested_next_step: "" };

/** A vote, plus up to three short answers. One per person and project; the server enforces that. */
export default function FeedbackForm({ projectId, onPosted }: { projectId: string; onPosted: (f: Feedback) => void }) {
  const toast = useToast();
  const [vote, setVote] = useState<Vote | null>(null);
  const [text, setText] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vote) return setError("Choose Good or Needs work first.");
    if (Object.values(text).some((t) => t.trim() && t.trim().length < MIN)) {
      return setError(`Write at least ${MIN} characters in each answer, or leave it empty.`);
    }
    setError("");
    setBusy(true);
    try {
      onPosted(await postFeedback(projectId, { vote, ...text }));
      toast("Feedback posted. Thanks for helping.", "success");
    } catch (err) {
      setError(errorMessage(err, "Couldn't post your feedback. Try again."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card p-5 sm:p-8 mb-10 space-y-6">
      <h3 className="text-xl font-black">Leave feedback</h3>
      <div role="group" aria-label="Overall vote">
        <span className="label">Overall vote</span>
        <div className="grid grid-cols-2 gap-3">
          {VOTES.map((v) => (
            <button
              key={v.value}
              type="button"
              onClick={() => setVote(v.value)}
              aria-pressed={vote === v.value}
              className={cn(
                "py-4 rounded-xl border font-black flex items-center justify-center gap-2 transition-colors",
                vote === v.value ? v.on : `border-line bg-panel-2 text-paper ${v.off}`,
              )}
            >
              <v.icon className="w-6 h-6" aria-hidden /> {v.label}
            </button>
          ))}
        </div>
      </div>
      {QUESTIONS.map((q) => (
        <Field key={q.key} label={q.label} note={`(optional, at least ${MIN} characters)`}>
          {(id) => (
            <textarea id={id} rows={2} maxLength={1500} value={text[q.key]} onChange={(e) => setText({ ...text, [q.key]: e.target.value })} className="field" placeholder={q.placeholder} />
          )}
        </Field>
      ))}
      <Alert>{error}</Alert>
      <Button type="submit" size="lg" loading={busy} className="w-full">Submit feedback</Button>
    </form>
  );
}
