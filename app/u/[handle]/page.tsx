import type { Metadata } from "next";
import PersonView from "@/features/profile/PersonView";

interface Props {
  params: { handle: string };
}

export function generateMetadata({ params }: Props): Metadata {
  return { title: decodeURIComponent(params.handle) };
}

export default function Page({ params }: Props) {
  return <PersonView handle={decodeURIComponent(params.handle)} />;
}
