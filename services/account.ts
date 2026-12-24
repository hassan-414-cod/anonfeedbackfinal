import { api } from "@/lib/api";
import type { Feedback, Me, Project, Session } from "@/types";

export type ProfileChanges = Pick<Me, "identity_mode" | "display_name" | "field" | "headline" | "company" | "bio">;

export const getSession = () => api<Session>("/me");
export const logOut = () => api("/auth/logout", { method: "POST" });
export const openSampleAccount = () => api<Session>("/auth/sample", { method: "POST" });
export const sendPasswordReset = (email: string) => api("/auth/password-reset", { json: { email } });

export const updateProfile = (changes: ProfileChanges) => api<Session>("/me/profile", { method: "PATCH", json: changes });
export const newHandle = () => api<Session>("/me/handle", { method: "POST" });
export const setPlan = (status: "active" | "inactive") => api<Session>("/me/plan", { json: { status } });
export const deleteAccount = () => api("/me", { method: "DELETE" });

export const getMyProjects = async () => (await api<{ projects: Project[] }>("/me/projects")).projects;
export const getMyFeedback = async () => (await api<{ feedback: Feedback[] }>("/me/feedback")).feedback;
