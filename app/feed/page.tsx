import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import ExploreView from "@/features/explore/ExploreView";

export const metadata: Metadata = {
  title: "Explore projects",
  description: "Projects from every field, open for honest feedback. Some are for sale.",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <ExploreView />
    </Suspense>
  );
}
