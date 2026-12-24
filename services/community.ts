import { api } from "@/lib/api";
import type { AdminStats, LeaderboardEntry, Report, ReportReason, ReportTarget, SiteStats } from "@/types";

export const getSiteStats = () => api<SiteStats>("/stats");

export const getLeaderboard = async (by: "builder" | "reviewer") =>
  (await api<{ users: LeaderboardEntry[] }>(`/leaderboard?by=${by}`)).users;

export const sendReport = (report: { target_type: ReportTarget; target_id: string; project_id?: string; reason: ReportReason }) =>
  api("/reports", { json: report });

/* staff only */

export const getAdminStats = async () => (await api<{ stats: AdminStats }>("/admin/stats")).stats;
export const listOpenReports = async () => (await api<{ reports: Report[] }>("/admin/reports?status=open")).reports;
export const resolveReport = (id: string, action: "dismiss" | "hide" | "hide_and_ban") =>
  api(`/admin/reports/${id}`, { json: { action } });
