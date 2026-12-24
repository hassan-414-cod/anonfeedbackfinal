import type { Metadata } from "next";
import { OnboardingView } from "@/features/profile/ProfileFormViews";

export const metadata: Metadata = {
  title: "Set up your profile",
};

export default function Page() {
  return <OnboardingView />;
}
