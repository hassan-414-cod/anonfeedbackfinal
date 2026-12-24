import type { Metadata } from "next";
import NotificationsView from "@/features/activity/NotificationsView";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function Page() {
  return <NotificationsView />;
}
