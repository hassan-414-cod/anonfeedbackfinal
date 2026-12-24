import { api } from "@/lib/api";
import type { ProjectRequest, RequestKind } from "@/types";

/** Download requests and buyers' offers. */
const PATH: Record<RequestKind, string> = { download: "download-requests", buy: "buy-requests" };

export const requestDownload = (projectId: string, message: string) =>
  api(`/projects/${projectId}/download-requests`, { json: { message } });

export const sendOffer = (projectId: string, offer: { offer?: number; message: string }) =>
  api(`/projects/${projectId}/buy-requests`, { json: offer });

/** Requests other people made on my projects. */
export const listReceived = async (kind: RequestKind) =>
  (await api<{ requests: ProjectRequest[] }>(`/me/${PATH[kind]}`)).requests;

/** Requests I made on other people's projects; `person` is the project's owner. */
export const listSent = async () => (await api<{ requests: ProjectRequest[] }>("/me/sent-requests")).requests;

export const answerRequest = (kind: RequestKind, id: string, status: "approved" | "accepted" | "declined") =>
  api(`/${PATH[kind]}/${id}`, { method: "PATCH", json: { status } });
