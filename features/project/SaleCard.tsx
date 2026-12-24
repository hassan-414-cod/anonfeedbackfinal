"use client";

import { useState } from "react";
import { Check, Clock, Tag, X } from "lucide-react";
import { MessageButton } from "@/components/person/PersonActions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/lib/auth-context";
import { errorMessage, formatPrice } from "@/lib/format";
import { sendOffer } from "@/services/requests";
import type { Project } from "@/types";

/** Price and offers, for projects that are for sale. The owner sees offers under Dashboard → Buyers. */
export default function SaleCard({ project, onChange }: { project: Project; onChange: (changes: Partial<Project>) => void }) {
  return (
    <section className="card p-6 border-acid/40 bg-acid/5" aria-label="For sale">
      <div className="mono text-[10px] uppercase tracking-widest text-acid mb-2 flex items-center gap-1">
        <Tag className="w-3 h-3" aria-hidden /> for sale
      </div>
      <div className="text-3xl font-black mb-2">{formatPrice(project.price, project.currency)}</div>
      <p className="text-sm text-fog mb-5">
        {project.is_owner
          ? "Offers from buyers show up under Dashboard → Buyers. You can change the price or stop selling there too."
          : "Send the seller an offer. They'll see it in their dashboard and get back to you."}
      </p>
      {project.is_owner ? (
        <ButtonLink href="/dashboard?tab=buyers" variant="ghost">See buyers</ButtonLink>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Offer project={project} onSent={() => onChange({ my_buy_request: "new" })} />
          <MessageButton person={project.owner} projectId={project.id} label="Message the seller" />
        </div>
      )}
    </section>
  );
}

function Offer({ project, onSent }: { project: Project; onSent: () => void }) {
  const { user, openAuth, toast } = useAuth();
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (project.my_buy_request === "new") {
    return (
      <span className="chip text-amber-300 border-amber-400/40">
        <Clock className="w-3 h-3" aria-hidden /> offer sent, waiting for the seller
      </span>
    );
  }
  if (project.my_buy_request === "accepted") {
    return (
      <span className="chip text-acid border-acid/40">
        <Check className="w-3 h-3" aria-hidden /> the seller accepted your offer
      </span>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return setError("Tell the seller a little about what you need.");
    setError("");
    setBusy(true);
    try {
      await sendOffer(project.id, { offer: offer ? Number(offer) : undefined, message: message.trim() });
      toast("Offer sent to the seller.", "success");
      onSent();
    } catch (err) {
      setError(errorMessage(err, "Couldn't send your offer."));
      setBusy(false);
    }
  };

  return (
    <>
      {project.my_buy_request === "declined" && (
        <span className="chip text-alert border-alert/40"><X className="w-3 h-3" aria-hidden /> your last offer was declined</span>
      )}
      <Button onClick={() => (user ? setOpen(true) : openAuth("login"))}>
        <Tag className="w-4 h-4" /> I want to buy this
      </Button>
      {open && (
        <Modal title="Make an offer" intro={`Asking price: ${formatPrice(project.price, project.currency)}`} onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-5">
            <Field label={`Your offer in ${project.currency || "USD"}`} note="(optional)">
              {(id) => (
                <input id={id} data-autofocus type="number" min={0} inputMode="decimal" value={offer} onChange={(e) => setOffer(e.target.value)} className="field" placeholder="Blank = the asking price" />
              )}
            </Field>
            <Field label="Message to the seller" help="Never share passwords or card numbers here.">
              {(id) => (
                <textarea id={id} rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} className="field" placeholder="What you need it for, questions, how you'd like to pay" />
              )}
            </Field>
            <Alert>{error}</Alert>
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={busy}>Send offer</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
