import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import DashboardView from "@/features/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <DashboardView />
    </Suspense>
  );
}
