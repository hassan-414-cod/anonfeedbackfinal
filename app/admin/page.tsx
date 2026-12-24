import type { Metadata } from "next";
import AdminView from "@/features/admin/AdminView";

export const metadata: Metadata = {
  title: "Moderation",
};

export default function Page() {
  return <AdminView />;
}
