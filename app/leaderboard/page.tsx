import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import LeaderboardView from "@/features/leaderboard/LeaderboardView";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The people whose projects and feedback others value most.",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <LeaderboardView />
    </Suspense>
  );
}
