const db = require("../db");
const { peopleByIds } = require("../services/people");
const path = require("path");
const { anonLabel, anonymousPerson, downloadName } = require("./identity");

// Public JSON shapes. They keep the field names the frontend already uses, but never include
// another user's account id or email: only the mask handle plus is_owner / is_mine flags.

const projectBase = () =>
  db("projects as p")
    .join("profiles as pr", "pr.account_id", "p.owner_id")
    .leftJoin("project_files as f", "f.project_id", "p.id")
    .select(
      "p.id", "p.owner_id", "p.anonymous", "pr.anon_no", "pr.handle as owner_handle", "pr.display_name as owner_name", "p.title", "p.category", "p.description",
      "p.type", "p.link_url", "p.code_snippet", "p.download_permission",
      "p.visibility", "p.for_sale", "p.price", "p.currency",
      "p.upvotes", "p.downvotes", "p.feedback_count", "p.hidden_at", "p.created_at",
      "f.file_name", "f.content_type as file_type", "f.size_bytes as file_size",
    );

function projectJson(r, viewer, owner) {
  const isOwner = !!viewer && viewer.id === r.owner_id;
  const hideFile = r.download_permission === "off" && !isOwner;
  return {
    id: r.id,
    owner_handle: r.anonymous ? anonLabel(r.anon_no) : r.owner_handle,
    owner,
    anonymous: r.anonymous,
    is_owner: isOwner,
    visibility: r.visibility,
    for_sale: r.for_sale,
    price: r.price === null ? null : Number(r.price),
    currency: r.currency,
    title: r.title,
    category: r.category,
    description: r.description,
    type: r.type,
    link_or_file_url: r.link_url ?? undefined,
    code_snippet: r.code_snippet ?? undefined,
    download_permission: r.download_permission,
    upvotes: r.upvotes,
    downvotes: r.downvotes,
    feedback_count: r.feedback_count,
    created_at: r.created_at,
    ...(r.file_name
      ? {
          file_url: hideFile ? undefined : `/api/projects/${r.id}/file`,
          file_name: downloadName({
            anonymous: r.anonymous, anonNo: r.anon_no, name: r.owner_name || r.owner_handle,
            title: r.title, extension: path.extname(r.file_name).toLowerCase(),
          }),
          file_type: r.file_type,
          file_size: Number(r.file_size),
        }
      : {}),
  };
}

const feedbackBase = () =>
  db("feedback as fb")
    .join("profiles as pr", "pr.account_id", "fb.reviewer_id")
    .join("projects as p", "p.id", "fb.project_id")
    .select(
      "fb.id", "fb.project_id", "fb.reviewer_id", "fb.anonymous", "pr.anon_no", "pr.handle as reviewer_handle", "fb.vote",
      "fb.whats_good", "fb.whats_improvable", "fb.suggested_next_step",
      "fb.marked_helpful", "fb.created_at", "p.title as project_title",
    );

function feedbackJson(r, viewer, reviewer) {
  return {
    id: r.id,
    project_id: r.project_id,
    project_title: r.project_title,
    reviewer_handle: r.anonymous ? anonLabel(r.anon_no) : r.reviewer_handle,
    reviewer,
    anonymous: r.anonymous,
    is_mine: !!viewer && viewer.id === r.reviewer_id,
    vote: r.vote,
    whats_good: r.whats_good,
    whats_improvable: r.whats_improvable,
    suggested_next_step: r.suggested_next_step,
    has_text: !!(r.whats_good || r.whats_improvable || r.suggested_next_step),
    marked_helpful: r.marked_helpful,
    created_at: r.created_at,
  };
}

/** Rows from projectBase / feedbackBase as JSON, each with its owner or reviewer attached. */
async function withAuthors(rows, authorKey, viewer, toJson) {
  // Profiles are only looked up for named posts.
  const people = await peopleByIds(rows.filter((r) => !r.anonymous).map((r) => r[authorKey]), viewer);
  return rows.map((r) => {
    const author = r.anonymous
      ? anonymousPerson(r.anon_no, viewer?.id === r[authorKey])
      : people.get(r[authorKey]);
    return toJson(r, viewer, author);
  });
}

const projectList = (rows, viewer) => withAuthors(rows, "owner_id", viewer, projectJson);
const feedbackList = (rows, viewer) => withAuthors(rows, "reviewer_id", viewer, feedbackJson);

module.exports = { projectBase, projectList, feedbackBase, feedbackList };
