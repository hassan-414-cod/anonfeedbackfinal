import { api } from "@/lib/api";
import type { Connections, Person, Project } from "@/types";

const at = (handle: string) => `/connections/${encodeURIComponent(handle)}`;

export async function searchPeople({ q, field }: { q?: string; field?: string }) {
  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (field) qs.set("field", field);
  return (await api<{ people: Person[] }>(`/people?${qs}`)).people;
}

export const getPerson = (handle: string) =>
  api<{ person: Person; projects: Project[] }>(`/people/${encodeURIComponent(handle)}`);

export const getConnections = () => api<Connections>("/connections");
export const requestConnection = (handle: string) => api(at(handle), { json: {} });
export const acceptConnection = (handle: string) => api(`${at(handle)}/accept`, { json: {} });
/** Cancels my request, declines theirs, or removes a connection. */
export const removeConnection = (handle: string) => api(at(handle), { method: "DELETE" });
