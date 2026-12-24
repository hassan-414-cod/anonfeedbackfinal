import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import RoomsView from "@/features/rooms/RoomsView";

export const metadata: Metadata = {
  title: "Chat rooms",
  description: "Anonymous group rooms for design, code, startup ideas and more.",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <RoomsView />
    </Suspense>
  );
}
