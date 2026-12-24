import type { Metadata } from "next";
import { EditProfileView } from "@/features/profile/ProfileFormViews";

export const metadata: Metadata = {
  title: "Edit profile",
};

export default function Page() {
  return <EditProfileView />;
}
