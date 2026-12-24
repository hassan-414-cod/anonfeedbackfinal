import type { Metadata } from "next";
import RoomView from "@/features/rooms/RoomView";
import { DEFAULT_ROOMS } from "@/lib/constants";

interface Props {
  params: { id: string };
}

export function generateMetadata({ params }: Props): Metadata {
  return { title: DEFAULT_ROOMS.find((r) => r.id === params.id)?.name || "Chat room" };
}

export default function Page({ params }: Props) {
  return <RoomView id={decodeURIComponent(params.id)} />;
}
