import type { Metadata } from "next";
import BillingView from "@/features/billing/BillingView";

export const metadata: Metadata = {
  title: "Plans",
  description: "What the Free and Pro plans include.",
};

export default function Page() {
  return <BillingView />;
}
