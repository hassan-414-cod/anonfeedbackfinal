import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageMessage } from "@/components/ui/Feedback";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageMessage
      code="404"
      title="This page doesn't exist"
      action={<><ButtonLink href="/">Go home</ButtonLink><ButtonLink href="/feed" variant="ghost">Explore projects</ButtonLink></>}
    >
      The link may be old, or mistyped.
    </PageMessage>
  );
}
