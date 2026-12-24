import { api } from "@/lib/api";
import type { Conversation, DirectMessage, Thread } from "@/types";

const at = (handle: string) => `/conversations/${encodeURIComponent(handle)}`;

export const listConversations = async () =>
  (await api<{ conversations: Conversation[] }>("/conversations")).conversations;

/** Opening a thread marks their messages as read. */
export const getThread = (handle: string) => api<Thread>(at(handle));

export const sendMessage = async (handle: string, text: string, projectId?: string) =>
  (await api<{ message: DirectMessage }>(at(handle), { json: { text, project_id: projectId } })).message;
