"use client";

import { useState } from "react";
import { EyeOff, Loader2, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { FIELDS, displayName, roleLine } from "@/lib/helpers";
import Avatar from "./Avatar";

/** Profile setup / edit. Used by /onboarding (first time) and /profile/edit. */
export default function ProfileForm({ submitLabel, onSaved }: { submitLabel: string; onSaved: () => void }) {
  const { userProfile, refreshProfile, toast } = useAuth();
  const [mode, setMode] = useState<"anonymous" | "named">(userProfile?.identity_mode === "named" ? "named" : "anonymous");
  const [name, setName] = useState<string>(userProfile?.display_name || "");
  const [field, setField] = useState<string>(userProfile?.field || "");
  const [headline, setHeadline] = useState<string>(userProfile?.headline || "");
  const [company, setCompany] = useState<string>(userProfile?.company || "");
  const [bio, setBio] = useState<string>(userProfile?.bio || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handle = userProfile?.anonymous_handle || "";
  const preview = { anonymous_handle: handle, identity_mode: mode, display_name: name, headline, company, field };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "named" && !name.trim()) return setError("Add the name you want people to see, or choose to stay anonymous.");
    if (!field) return setError("Pick the field you work in.");
    setSaving(true);
    try {
      await api("/me/profile", {
        method: "PATCH",
        json: {
          identity_mode: mode,
          display_name: mode === "named" ? name.trim() : "",
          field,
          headline: headline.trim(),
          company: company.trim(),
          bio: bio.trim(),
        },
      });
      await refreshProfile();
      toast("Profile saved.", "success");
      onSaved();
    } catch (err: any) {
      setError(err?.message || "Couldn't save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const ModeCard = ({ value, icon: Icon, title, text }: { value: "anonymous" | "named"; icon: any; title: string; text: string }) => (
    <button
      type="button"
      onClick={() => setMode(value)}
      aria-pressed={mode === value}
      className={`text-left p-4 rounded-xl border transition-all ${
        mode === value ? "border-acid bg-acid/10" : "border-line bg-panel hover:border-fog"
      }`}
    >
      <Icon className={`w-5 h-5 mb-2 ${mode === value ? "text-acid" : "text-fog"}`} />
      <div className="font-bold">{title}</div>
      <div className="text-xs text-fog mt-1">{text}</div>
    </button>
  );

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <form onSubmit={submit} className="space-y-6">
        {error && (
          <div role="alert" className="bg-alert/10 border border-alert/40 text-alert p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div>
          <span className="label">How do you want to appear?</span>
          <div className="grid sm:grid-cols-2 gap-3">
            <ModeCard value="named" icon={UserRound} title="Show my name" text="People see your name. Good for networking and selling." />
            <ModeCard value="anonymous" icon={EyeOff} title="Stay anonymous" text={`People see ${handle || "a random handle"}. You can switch any time.`} />
          </div>
        </div>

        {mode === "named" && (
          <div>
            <label className="label" htmlFor="pf-name">Your name</label>
            <input id="pf-name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Sara Malik" />
          </div>
        )}

        <div>
          <label className="label" htmlFor="pf-field">Your field *</label>
          <select id="pf-field" value={field} onChange={(e) => setField(e.target.value)} className="field">
            <option value="" disabled>Choose a field</option>
            {FIELDS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <label className="label" htmlFor="pf-headline">Designation</label>
            <input id="pf-headline" maxLength={60} value={headline} onChange={(e) => setHeadline(e.target.value)} className="field" placeholder="Analyst, Student, Founder… anything" />
          </div>
          <div>
            <label className="label" htmlFor="pf-company">Company <span className="normal-case">(optional)</span></label>
            <input id="pf-company" maxLength={60} value={company} onChange={(e) => setCompany(e.target.value)} className="field" placeholder="Where you work, or leave blank" />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="pf-bio">About you <span className="normal-case">(optional)</span></label>
          <textarea id="pf-bio" rows={3} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} className="field" placeholder="What you work on, and what kind of feedback you can give." />
          <div className="mono text-[10px] text-fog mt-1 text-right">{bio.length}/300</div>
        </div>

        <button disabled={saving} className="btn btn-acid h-12 px-8 w-full sm:w-auto">
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : submitLabel}
        </button>
      </form>

      <aside className="card p-6 lg:sticky lg:top-24">
        <div className="mono text-[10px] uppercase tracking-widest text-fog mb-4">How others see you</div>
        <div className="flex items-center gap-4">
          <Avatar handle={handle} size={56} square />
          <div className="min-w-0">
            <div className="text-lg font-black truncate flex items-center gap-2">
              {displayName(preview) || "Your name"}
              {mode === "anonymous" && <EyeOff className="w-4 h-4 text-fog" />}
            </div>
            <div className="text-sm text-fog truncate">{roleLine(preview) || "Designation"}</div>
          </div>
        </div>
        {field && <div className="chip mt-4">{field}</div>}
        {bio && <p className="text-sm text-paper/80 mt-4 line-clamp-4">{bio}</p>}
        <p className="text-xs text-fog mt-5 border-t border-line pt-4">Your email is never shown to anyone.</p>
      </aside>
    </div>
  );
}
