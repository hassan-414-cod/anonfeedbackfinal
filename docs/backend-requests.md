# Backend changes the new frontend needs

The frontend was redesigned around the full product idea: people share projects from **any field**,
build a **profile** (real name *or* anonymous), **connect**, **message each other**, and **sell** projects.
Owners choose whether each project is **public or hidden**.

Every screen below already works in the browser against sample data (`NEXT_PUBLIC_MOCK_API=1`,
see `lib/mock-api.ts`). That file is the most exact description of the shapes the UI expects:
each new endpoint there returns what the real one should. Existing endpoints keep working as they are.

Paths are relative to `/api`. "Person" means the public person shape in section 1.

---

## 1. Profiles: name or anonymous, field, designation, company

**New columns on `profiles`**

| column | type | notes |
|---|---|---|
| `identity_mode` | enum `anonymous` \| `named`, default `anonymous` | |
| `display_name` | text, nullable, max 60 | only shown when `identity_mode = named` |
| `field` | text, nullable | one of the FIELDS list (section 4) |
| `headline` | text, nullable, max 60 | "designation": free text (Analyst, Student, Founder…) |
| `company` | text, nullable, max 60 | free text, optional |
| `bio` | text, nullable, max 300 | |
| `onboarded` | boolean, default `false` | set `true` on first profile save |

**`GET /me`**: add the new columns to `profile`, plus `onboarded`, `handle` (same as `anonymous_handle`)
and `connections_count`. When `onboarded` is `false` the UI sends the user to `/onboarding` after signup.
Existing accounts can be migrated with `onboarded = true` so nobody gets forced through it.

**`PATCH /me/profile`** *(new)*
body: `{ identity_mode, display_name, field, headline, company, bio }` (all optional), returns the same shape as `GET /me`.
Validate `field` against FIELDS, trim strings, and require `display_name` when `identity_mode = named`.

**Public person shape** (used everywhere a person appears):

```json
{
  "handle": "LunarFox#3391",
  "anonymous_handle": "LunarFox#3391",
  "identity_mode": "named",
  "display_name": "Sara Malik",
  "field": "Finance & Accounting",
  "headline": "Financial Analyst",
  "company": "Northbridge Capital",
  "bio": "...",
  "builder_score": 34,
  "reviewer_score": 51,
  "projects_count": 3,
  "connections_count": 12,
  "connection_status": "none | pending_sent | pending_received | connected | self",
  "joined_at": "2026-…"
}
```

**Anonymity rule:** when `identity_mode = anonymous`, `display_name` must be `null` in every public payload
(never send it to other users). Still never expose account ids or emails.

## 2. People and public profiles *(new)*

| Method | Path | Returns |
|---|---|---|
| GET | `/people?q=&field=` | `{ people: Person[] }`: onboarded users except me; `q` matches display name (only when named), handle, headline, company |
| GET | `/people/:handle` | `{ person: Person, projects: Project[] }`: their **public** projects (plus hidden ones if it's me). 404 if no such handle |

The handle contains `#`, so the frontend sends it URL-encoded (`LunarFox%233391`).

## 3. Connections *(new)*

Table `connections (requester_id, addressee_id, status pending|accepted, created_at)`, unique per pair.

| Method | Path | Notes |
|---|---|---|
| GET | `/connections` | `{ connections: Person[], incoming: Person[], outgoing: Person[] }` |
| POST | `/connections/:handle` | send request; if they already requested me, accept instead |
| POST | `/connections/:handle/accept` | accept their pending request |
| DELETE | `/connections/:handle` | cancel my request, decline theirs, or remove a connection |

All return `{ person: Person }` with the updated `connection_status`. Rate-limit requests.

## 4. Projects: any field, visibility, selling, owner info

**Categories → fields.** Replace `CATEGORIES` in `backend/src/constants.js` with this list (must match `lib/helpers.ts`):

```
Technology & IT, Software Development, Data & AI, Design & Creative, Marketing & Sales,
Finance & Accounting, Business & Startups, Logistics & Supply Chain, Engineering, Healthcare,
Education, Real Estate, Legal, Media & Content, Research & Science, Other
```

Existing rows with old categories can stay; the UI still renders them.

**New columns on `projects`**

| column | type | notes |
|---|---|---|
| `visibility` | enum `public` \| `private`, default `public` | `private` = only the owner (and staff) can see it. Different from moderation `hidden_at` |
| `for_sale` | boolean, default `false` | |
| `price` | numeric(12,2), nullable | null = "price on request" |
| `currency` | char(3), default `USD` | UI offers USD, EUR, GBP, PKR, INR, AED |

**`POST /projects`** (multipart): accept new form fields `visibility`, `for_sale` (`"true"`/`"false"`), `price`, `currency`.

**`PATCH /projects/:id`**: also accept `visibility`, `for_sale`, `price`, `currency`.

**`GET /projects`**: exclude `visibility = private`; support `?for_sale=1` and `?category=`.
`/stats` should count public projects only. **`GET /projects/:id`**: 404 for private projects unless owner or staff.

**Project JSON**: add `visibility`, `for_sale`, `price`, `currency`, and an `owner: Person` object
(keep `owner_handle` for compatibility). Feedback JSON: add `reviewer: Person` (keep `reviewer_handle`).

Likes: the UI shows `upvotes` as "likes" and `downvotes` as "needs work". No backend change needed.

## 5. Direct messages *(new)*

Tables: `conversations (id, user_a, user_b, last_message_at)` and
`direct_messages (id, conversation_id, sender_id, body, project_id nullable, created_at, read_at nullable)`.

| Method | Path | Returns |
|---|---|---|
| GET | `/conversations` | `{ conversations: [{ person: Person, last_message: { text, created_at, is_mine }, unread: number }] }` newest first |
| GET | `/conversations/:handle` | `{ person: Person, messages: [{ id, text, is_mine, created_at, project_id }] }` oldest first; marks theirs as read |
| POST | `/conversations/:handle` | body `{ text, project_id? }` → `{ message }`. Max 2000 chars, ~1 msg/sec rate limit |

`project_id` is set when the chat starts from "Contact seller" on a project for sale. The UI polls
the open thread every 5 s; a WebSocket/SSE stream can replace that later. Messages must be reportable
(`POST /reports` with `target_type: "message"`), and people should be able to block someone (later).

## 6. Not needed yet, nice later

- An unread message count in `GET /me` (for a badge on "Messages" in the navbar).
- Notifications for new connection requests and messages.
- Paid checkout for project sales (right now buyers and sellers agree it in chat).
