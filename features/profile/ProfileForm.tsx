"use client";

import { useState } from "react";
import { EyeOff, UserRound } from "lucide-react";
import Avatar from "@/components/person/Avatar";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { ChoiceCard, Field } from "@/components/ui/Fields";
import { useAuth } from "@/lib/auth-context";
import { FIELDS } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { displayName, handleOf, roleLine } from "@/lib/person";
import { updateProfile } from "@/services/account";
import type { IdentityMode, Me } from "@/types";

const BIO_MAX = 300;

/** Profile setup and edit, used by /onboarding and /profile/edit. */
export default function ProfileForm({ profile, submitLabel, onSaved }: { profile: Me; submitLabel: string; onSaved: () => void }) {
  const { refreshProfile, toast } = useAuth();
  const [mode, setMode] = useState<IdentityMode>(profile.identity_mode === "named" ? "named" : "anonymous");
  const [name, setName] = useState(profile.display_name || "");
  const [field, setField] = useState(profile.field || "");
  const [headline, setHeadline] = useState(profile.headline || "");
  const [company, setCompany] = useState(profile.company || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handle = handleOf(profile);
  const preview = { anonymous_handle: handle, identity_mode: mode, display_name: name, headline, company };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "named" && !name.trim()) return setError("Add the name you want people to see, or choose to stay anonymous.");
    if (!field) return setError("Pick the field you work in.");
    setError("");
    setSaving(true);
    try {
      await updateProfile({
        identity_mode: mode,
        // Only sent when it is shown: the server doesn't accept an empty name.
        ...(mode === "named" ? { display_name: name.trim() } : {}),
        field,
        headline: headline.trim(),
        company: company.trim(),
        bio: bio.trim(),
      });
      await refreshProfile();
      toast("Profile saved.", "success");
      onSaved();
    } catch (err) {
      setError(errorMessage(err, "Couldn't save your profile. Try again."));
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <form onSubmit={submit} className="space-y-6 min-w-0">
        <div role="group" aria-label="How do you want to appear?">
          <span className="label">How do you want to appear?</span>
          <div className="grid sm:grid-cols-2 gap-3">
            <ChoiceCard icon={UserRound} title="Show my name" text="People see your name. Good for networking and selling." selected={mode === "named"} onSelect={() => setMode("named")} />
            <ChoiceCard icon={EyeOff} title="Stay anonymous" text={`People see ${handle || "a random handle"}. You can switch any time.`} selected={mode === "anonymous"} onSelect={() => setMode("anonymous")} />
          </div>
        </div>
        {mode === "named" && (
          <Field label="Your name">
            {(id) => <input id={id} maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Sara Malik" />}
          </Field>
        )}
        <Field label="Your field">
          {(id) => (
            <select id={id} value={field} onChange={(e) => setField(e.target.value)} className="field">
              <option value="" disabled>Choose a field</option>
              {FIELDS.map((f) => <option key={f}>{f}</option>)}
            </select>
          )}
        </Field>
        <div className="grid sm:grid-cols-2 gap-6">
          <Field label="Designation" note="(optional)">
            {(id) => <input id={id} maxLength={60} value={headline} onChange={(e) => setHeadline(e.target.value)} className="field" placeholder="Analyst, Student, Founder… anything" />}
          </Field>
          <Field label="Company" note="(optional)">
            {(id) => <input id={id} maxLength={60} value={company} onChange={(e) => setCompany(e.target.value)} className="field" placeholder="Where you work, or leave blank" />}
          </Field>
        </div>
        <Field label="About you" note="(optional)" help={`${bio.length}/${BIO_MAX}`}>
          {(id) => (
            <textarea id={id} rows={3} maxLength={BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} className="field" placeholder="What you work on, and what kind of feedback you can give." />
          )}
        </Field>
        <Alert>{error}</Alert>
        <Button type="submit" size="lg" loading={saving} className="px-8 w-full sm:w-auto">{submitLabel}</Button>
      </form>

      <aside className="card p-6 lg:sticky lg:top-24 min-w-0">
        <h2 className="mono text-[10px] uppercase tracking-widest text-fog mb-4">How others see you</h2>
        <div className="flex items-center gap-4">
          <Avatar handle={handle} size={56} square />
          <div className="min-w-0">
            <div className="text-lg font-black truncate">{displayName(preview) || "Your name"}</div>
            <div className="text-sm text-fog truncate">{roleLine(preview) || "Designation"}</div>
          </div>
        </div>
        {field && <div className="chip mt-4">{field}</div>}
        {bio && <p className="text-sm text-paper/80 mt-4 line-clamp-4 break-words">{bio}</p>}
        <p className="text-xs text-fog mt-5 border-t border-line pt-4">Your email is never shown to anyone.</p>
      </aside>
    </div>
  );
}
