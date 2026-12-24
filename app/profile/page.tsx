import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import MyProfileView from "@/features/profile/MyProfileView";

export const metadata: Metadata = {
  title: "Your profile",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <MyProfileView />
    </Suspense>
  );
}
