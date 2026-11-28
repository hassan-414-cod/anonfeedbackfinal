const db = require("../db");

// The public shape of a person, used everywhere someone appears. It never carries an account id
// or email, and the real name only when the person chose to show it.

const peopleBase = (viewer) =>
  db("profiles as pr")
    .join("accounts as a", "a.id", "pr.account_id")
    .select(
      "pr.account_id", "pr.handle", "pr.display_name", "pr.field", "pr.headline",
      "pr.company", "pr.bio", "pr.builder_score", "pr.reviewer_score", "pr.created_at",
      db.raw(`(SELECT count(*)::int FROM projects p
                WHERE p.owner_id = pr.account_id AND p.visibility = 'public' AND p.hidden_at IS NULL
                  AND NOT p.anonymous) AS projects_count`),
      db.raw(`(SELECT count(*)::int FROM connections c
                WHERE c.status = 'accepted' AND pr.account_id IN (c.requester_id, c.addressee_id)) AS connections_count`),
      db.raw(
        `(SELECT CASE WHEN c.status = 'accepted' THEN 'connected'
                      WHEN c.requester_id = ?::uuid THEN 'pending_sent'
                      ELSE 'pending_received' END
            FROM connections c
           WHERE (c.requester_id = ?::uuid AND c.addressee_id = pr.account_id)
              OR (c.addressee_id = ?::uuid AND c.requester_id = pr.account_id)) AS connection_status`,
        Array(3).fill(viewer && !viewer.anonymous ? viewer.id : null),
      ),
    );

function personJson(r, viewer) {
  const isMe = !!viewer && viewer.id === r.account_id;
  return {
    handle: r.handle,
    anonymous_handle: r.handle,
    identity_mode: r.display_name ? "named" : "anonymous",
    display_name: r.display_name,
    field: r.field,
    headline: r.headline,
    company: r.company,
    bio: r.bio,
    builder_score: r.builder_score,
    reviewer_score: r.reviewer_score,
    projects_count: r.projects_count,
    connections_count: r.connections_count,
    connection_status: isMe ? "self" : r.connection_status || "none",
    joined_at: r.created_at,
  };
}

/** Map of account id -> person, for attaching owners and reviewers to other payloads. */
async function peopleByIds(ids, viewer) {
  if (!ids.length) return new Map();
  const rows = await peopleBase(viewer).whereIn("pr.account_id", [...new Set(ids)]);
  return new Map(rows.map((r) => [r.account_id, personJson(r, viewer)]));
}

/** The row for a handle, or null. Suspended accounts are treated as gone. */
async function findByHandle(handle, viewer) {
  return (await peopleBase(viewer).where("pr.handle", handle).whereNull("a.banned_at").first()) || null;
}

module.exports = { peopleBase, personJson, peopleByIds, findByHandle };
