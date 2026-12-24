import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import NetworkView from "@/features/network/NetworkView";

export const metadata: Metadata = {
  title: "Network",
  description: "Find people by field, designation or company and connect with them.",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <NetworkView />
    </Suspense>
  );
}
