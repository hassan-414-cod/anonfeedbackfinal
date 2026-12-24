import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import MessagesView from "@/features/messages/MessagesView";

export const metadata: Metadata = {
  title: "Messages",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MessagesView />
    </Suspense>
  );
}
