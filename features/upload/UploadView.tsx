"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";
import Gate from "@/features/auth/Gate";
import { oneOf } from "@/hooks/use-url-state";
import { useAuth } from "@/lib/auth-context";
import { PROJECT_TYPES } from "@/lib/constants";
import { displayName } from "@/lib/person";
import UploadForm, { type Uploaded } from "./UploadForm";

export default function UploadView() {
  const { user, userProfile } = useAuth();
  const type = oneOf(PROJECT_TYPES.map((t) => t.id), useSearchParams().get("type") || "");
  const [uploaded, setUploaded] = useState<Uploaded | null>(null);

  if (!user) return <Gate message="Log in or create an account to upload a project." />;
  return (
    <Page className="max-w-3xl mx-auto">
      {uploaded ? (
        <div className="card p-8 sm:p-10 text-center fade-up">
          <CheckCircle2 className="w-12 h-12 text-acid mx-auto mb-4" aria-hidden />
          <h1 className="text-2xl sm:text-3xl font-black mb-2">Project uploaded</h1>
          <p className="text-fog mb-1 break-words">&quot;{uploaded.title}&quot;</p>
          <p className="text-sm text-fog mb-8">
            {uploaded.visibility === "private" ? "Saved privately: only you can see it." : "It's public."} Posted as{" "}
            <span className="font-bold text-paper">{displayName(userProfile)}</span>.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <ButtonLink href={`/project/${uploaded.id}`}>View project</ButtonLink>
            <ButtonLink href="/dashboard" variant="ghost">Go to dashboard</ButtonLink>
            <Button variant="ghost" onClick={() => setUploaded(null)}>Upload another</Button>
          </div>
        </div>
      ) : (
        <UploadForm key={type} initialType={type} defaultField={userProfile?.field} onUploaded={setUploaded} />
      )}
    </Page>
  );
}
