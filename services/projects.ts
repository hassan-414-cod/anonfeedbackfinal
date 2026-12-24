import { api, upload } from "@/lib/api";
import type { Feedback, Project, Vote } from "@/types";

export const listProjects = async (limit = 100) =>
  (await api<{ projects: Project[] }>(`/projects?limit=${limit}`)).projects;

export const getProject = async (id: string) => (await api<{ project: Project }>(`/projects/${id}`)).project;

/** `form` holds the fields and files listed in docs/backend-requests.md, sections 4 and 7. */
export const createProject = (form: FormData, onProgress?: (percent: number) => void) =>
  upload<{ id: string }>("/projects", form, onProgress);

export type ProjectChanges = Partial<
  Pick<Project, "title" | "description" | "category" | "visibility" | "download_permission" | "for_sale" | "price" | "currency">
>;
export const updateProject = (id: string, changes: ProjectChanges) =>
  api(`/projects/${id}`, { method: "PATCH", json: changes });

export const deleteProject = (id: string) => api(`/projects/${id}`, { method: "DELETE" });

export const uploadCover = (id: string, image: Blob) => {
  const form = new FormData();
  form.set("cover", image, "cover.jpg");
  return upload<{ cover_image_url: string }>(`/projects/${id}/cover`, form);
};
export const removeCover = (id: string) => api(`/projects/${id}/cover`, { method: "DELETE" });

/** Counts a visit (the server ignores the owner's own). */
export const countView = (id: string) => api<{ views: number }>(`/projects/${id}/view`, { method: "POST" });

/** Counts the download and returns the file link; the server checks permission again. */
export const downloadFile = (id: string) =>
  api<{ url: string; file_name: string; downloads: number }>(`/projects/${id}/download`, { method: "POST" });

/* feedback */

export const listFeedback = async (projectId: string) =>
  (await api<{ feedback: Feedback[] }>(`/projects/${projectId}/feedback`)).feedback;

export interface NewFeedback {
  vote: Vote;
  whats_good: string;
  whats_improvable: string;
  suggested_next_step: string;
}
export const postFeedback = async (projectId: string, feedback: NewFeedback) =>
  (await api<{ feedback: Feedback }>(`/projects/${projectId}/feedback`, { json: feedback })).feedback;

export const markHelpful = (feedbackId: string) => api(`/feedback/${feedbackId}/helpful`, { method: "POST" });
