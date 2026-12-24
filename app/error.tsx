"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PageMessage } from "@/components/ui/Feedback";

/** Shown in place of a page that crashed; the navbar and footer stay. */
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <PageMessage
      title="Something broke on this page"
      action={<><Button onClick={reset}>Try again</Button><ButtonLink href="/" variant="ghost">Go home</ButtonLink></>}
    >
      It&apos;s on our side. Try again, or go back to the home page.
    </PageMessage>
  );
}
