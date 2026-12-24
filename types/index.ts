/** Shapes of the data the API returns. Services use them; every page gets them from there. */

export type ConnectionStatus = "none" | "pending_sent" | "pending_received" | "connected" | "self";
export type IdentityMode = "anonymous" | "named";

/** Someone as others see them. Most fields are missing on anonymous posts. */
export interface Person {
  handle?: string;
  anonymous_handle?: string;
  identity_mode?: IdentityMode;
  display_name?: string | null;
  field?: string | null;
  headline?: string | null;
  company?: string | null;
  bio?: string | null;
  builder_score?: number;
  reviewer_score?: number;
  projects_count?: number;
  connections_count?: number;
  connection_status?: ConnectionStatus;
  joined_at?: string;
}

/** The logged in person's own profile. */
export interface Me extends Person {
  subscription_status?: "active" | "inactive";
  onboarded?: boolean;
  /** Logged in with "Join as anonymous": the server refuses anything tied to a name. */
  anonymous?: boolean;
}

export interface User {
  uid: string;
  email: string | null;
  role?: "user" | "moderator" | "admin";
}

export type Session = { user: User | null; profile: Me | null };

export type ProjectType = "link" | "doc" | "code" | "image" | "video";
export type DownloadPermission = "download_allowed" | "on_request" | "view_only" | "off";
export type Visibility = "public" | "private";
export type DownloadStatus = "pending" | "approved" | "declined";
export type OfferStatus = "new" | "accepted" | "declined";

export interface Project {
  id: string;
  title: string;
  description?: string;
  category?: string;
  type?: ProjectType;
  created_at?: string;

  owner?: Person;
  owner_handle?: string;
  is_owner?: boolean;

  link_or_file_url?: string;
  code_snippet?: string;
  file_url?: string;
  file_name?: string;
  file_type?: string;
  file_size?: number;
  cover_image_url?: string | null;

  visibility?: Visibility;
  download_permission?: DownloadPermission;
  for_sale?: boolean;
  price?: number | null;
  currency?: string;

  upvotes?: number;
  downvotes?: number;
  feedback_count?: number;
  views?: number;
  downloads?: number;

  /** The viewer's own latest request, or null. */
  my_download_request?: DownloadStatus | null;
  my_buy_request?: OfferStatus | null;

  /** Only sent to the owner. */
  download_requests_count?: number;
  download_requests_pending?: number;
  buy_requests_count?: number;
  buy_requests_new?: number;
}

export type Vote = "up" | "down";

export interface Feedback {
  id: string;
  project_id: string;
  project_title?: string;
  reviewer?: Person | null;
  reviewer_handle?: string;
  is_mine?: boolean;
  vote: Vote;
  whats_good?: string;
  whats_improvable?: string;
  suggested_next_step?: string;
  has_text?: boolean;
  marked_helpful?: boolean;
  created_at?: string;
}

export type RequestKind = "download" | "buy";

/** A download request or a buyer's offer. `person` is the other side of it. */
export interface ProjectRequest {
  id: string;
  kind?: RequestKind;
  status: DownloadStatus | OfferStatus;
  message?: string;
  offer?: number | null;
  currency?: string;
  created_at?: string;
  project: Pick<Project, "id" | "title" | "price" | "currency" | "for_sale"> | null;
  person: Person | null;
}

export interface Connections {
  connections: Person[];
  incoming: Person[];
  outgoing: Person[];
}

export interface Conversation {
  person: Person;
  last_message: { text: string; created_at: string; is_mine: boolean };
  unread: number;
}

export interface DirectMessage {
  id: string;
  text: string;
  is_mine: boolean;
  created_at: string;
  project_id?: string | null;
}

export interface Thread {
  person: Person;
  messages: DirectMessage[];
}

export interface Room {
  id: string;
  name: string;
  topic: string;
  description?: string;
  message_count?: number;
  last_message_at?: string | null;
  created_at?: string;
}

export interface RoomMessage {
  id: string;
  text: string;
  author_handle: string;
  is_mine: boolean;
  created_at?: string;
}

export interface SiteStats {
  users: number;
  projects: number;
  feedback: number;
}

export interface LeaderboardEntry extends Person {
  id: string;
}

export type ReportTarget = "project" | "feedback" | "message" | "direct_message";
export type ReportReason = "Spam" | "Abuse" | "Irrelevant" | "Other";

export interface Report {
  id: string;
  target_type: ReportTarget;
  target_id: string;
  project_id: string | null;
  reason: string;
  created_at: string;
  preview: string | null;
  author_handle: string | null;
}

export type AdminStats = Partial<
  Record<"accounts" | "projects" | "feedback" | "messages" | "pro_users" | "open_reports", number>
>;
