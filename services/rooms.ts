import { api } from "@/lib/api";
import type { Room, RoomMessage } from "@/types";

export const listRooms = async () => (await api<{ rooms: Room[] }>("/rooms")).rooms;
export const getRoom = async (id: string) => (await api<{ room: Room }>(`/rooms/${id}`)).room;
export const createRoom = (room: Pick<Room, "name" | "topic" | "description">) => api<{ id: string }>("/rooms", { json: room });

/** Oldest first. `after` returns only newer messages, for polling. */
export const listRoomMessages = async (id: string, after?: string) =>
  (await api<{ messages: RoomMessage[] }>(`/rooms/${id}/messages${after ? `?after=${after}` : ""}`)).messages;

export const sendRoomMessage = async (id: string, text: string) =>
  (await api<{ message: RoomMessage }>(`/rooms/${id}/messages`, { json: { text } })).message;
