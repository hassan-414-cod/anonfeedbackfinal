# Backend changes the new frontend needs

The frontend was redesigned around the full product idea: people share projects from **any field**,
build a **profile** (real name *or* anonymous), **connect**, **message each other**, and **sell** projects.
Owners choose whether each project is **public or hidden**.

Every screen below already works in the browser against sample data (`NEXT_PUBLIC_MOCK_API=1`,
see `mocks/api.ts`). That file is the most exact description of the shapes the UI expects:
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

**`PATCH /projects/:id`**: also accept `visibility`, `for_sale`, `price`, `currency`, and `title` (1–80 chars), `description` (up to 2000), `category` for the Edit form on the dashboard.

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
the open thread every 5 s; a WebSocket/SSE stream can replace that later. Messages must be reportable:
`POST /reports` needs a new `target_type: "direct_message"` (`message` already means a chat-room message), and people should be able to block someone (later).

## 6. Downloads on request, views/downloads stats, buyers *(new)*

**Download permission** gets a fourth value. The project `download_permission` enum becomes:
`download_allowed` | `on_request` | `view_only` (shown as "No download") | `off` (file hidden).
`on_request` = people ask, the owner approves each request.

**New columns on `projects`**: `views int default 0`, `downloads int default 0`.

**Tables**
- `download_requests (id, project_id, requester_id, message text max 500, status pending|approved|declined, created_at, decided_at)`
- `buy_requests (id, project_id, buyer_id, offer numeric(12,2) null, currency char(3), message text max 1000, status new|accepted|declined, created_at, decided_at)`

| Method | Path | Notes |
|---|---|---|
| POST | `/projects/:id/view` | +1 view unless the viewer is the owner; returns `{ views }`. De-dupe per session/IP if you like |
| POST | `/projects/:id/download` | checks permission (owner, `download_allowed`, or an approved request when `on_request`), +1 download unless owner, returns `{ url, file_name, downloads }` (short-lived signed URL). 403 `request_required` / `download_off` otherwise |
| POST | `/projects/:id/download-requests` | body `{ message? }`. Only for `on_request` files, not the owner, one open request per person (409) |
| POST | `/projects/:id/buy-requests` | body `{ offer?, message }`. Only when `for_sale`, not the owner, one open offer per person (409) |
| GET | `/me/download-requests` | requests on **my** projects: `{ requests: [{ id, status, message, created_at, project: { id, title }, person: Person }] }` |
| GET | `/me/buy-requests` | offers on my projects: same shape plus `offer`, `currency`, and `project.price/currency` |
| GET | `/me/sent-requests` | what **I** asked for (dashboard → Sent): download requests and offers together, newest first. Same shape as the two above plus `kind: "download" \| "buy"`; `person` is the project's owner |
| PATCH | `/download-requests/:id` | owner only, body `{ status: "approved" \| "declined" }` |
| PATCH | `/buy-requests/:id` | owner only, body `{ status: "accepted" \| "declined" }` |

**Project JSON** additions: `views`, `downloads`, `my_download_request` and `my_buy_request`
(the viewer's latest status or `null`). For the **owner only**: `download_requests_count`,
`download_requests_pending`, `buy_requests_count`, `buy_requests_new` (used by the dashboard).

Note: once a buy offer is accepted, buyer and seller need a way to talk. That's the Messages
module (section 5); until it's switched on, accepted offers have no contact channel.

## 7. Project cover pictures *(new)*

Cards show `cover_image_url` when it's set; otherwise the frontend draws an automatic cover
(image projects use the image itself). Add **`projects.cover_image_url text null`** and return it
in the project JSON.

- **`POST /projects`** (multipart) also accepts:
  - `cover`: an image file the owner chose (the browser already shrinks it to ≤1200 px JPEG; accept
    jpg/png/webp up to 5 MB). Store it like other uploads and set `cover_image_url` to its URL.
  - `cover_url`: for link projects, the website's preview image (`og:image`) the form found. Only
    accept `http(s)` URLs. Better: download it on the server and store a copy, so covers don't break
    or leak visitors to the other site.
- **`POST /projects/:id/cover`** (multipart, field `cover`, owner only) → `{ cover_image_url }`.
- **`DELETE /projects/:id/cover`** (owner only) → `{ cover_image_url: null }`, back to the automatic cover.

Link previews themselves are read by a small route inside the Next.js app,
`app/api/link-preview/route.ts` (`GET /api/link-preview?url=`). It only fetches public http(s)
sites (private/loopback IPs blocked, redirects re-checked, 6 s timeout, 512 KB max). If you'd rather
have it in Express, move it to the backend with the same checks and delete the Next route.

## 8. Not needed yet, nice later

- One `GET /me/activity` for the bell in the navbar. Today the page adds it up itself from `/conversations`,
  `/connections`, `/me/download-requests`, `/me/buy-requests` and my projects (features/activity/activity-context.tsx).
- Which comments the owner has seen. That is remembered in the browser for now, so it isn't shared between devices.
- Paid checkout for project sales (right now buyers and sellers agree it in chat).
