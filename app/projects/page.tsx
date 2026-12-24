import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui/Feedback";
import UploadView from "@/features/upload/UploadView";

export const metadata: Metadata = {
  title: "Share a project",
  description: "Upload a link, document, design, video or code and get feedback from real people.",
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <UploadView />
    </Suspense>
  );
}
