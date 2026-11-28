// Anonymity is chosen at login, not on the profile. Each session is either named or anonymous, and
// everything posted remembers which, so old posts never change when the same person logs in again.
const SCORE_FUNCTIONS = (namedProject, namedReview) => [
  `CREATE OR REPLACE FUNCTION on_feedback_insert() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE projects
         SET upvotes        = upvotes   + (NEW.vote = 'up')::int,
             downvotes      = downvotes + (NEW.vote = 'down')::int,
             feedback_count = feedback_count + 1
       WHERE id = NEW.project_id;

      IF NEW.vote = 'up' THEN
        UPDATE profiles SET builder_score = builder_score + 1
         WHERE account_id = (SELECT owner_id FROM projects WHERE id = NEW.project_id${namedProject});
      END IF;
      RETURN NEW;
    END $$`,
  `CREATE OR REPLACE FUNCTION on_feedback_helpful() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.marked_helpful AND NOT OLD.marked_helpful${namedReview} THEN
        UPDATE profiles SET reviewer_score = reviewer_score + 1 WHERE account_id = NEW.reviewer_id;
      END IF;
      RETURN NEW;
    END $$`,
  `CREATE OR REPLACE FUNCTION on_feedback_delete() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      UPDATE projects
         SET upvotes        = upvotes   - (OLD.vote = 'up')::int,
             downvotes      = downvotes - (OLD.vote = 'down')::int,
             feedback_count = feedback_count - 1
       WHERE id = OLD.project_id;

      IF OLD.vote = 'up' THEN
        UPDATE profiles SET builder_score = GREATEST(builder_score - 1, 0)
         WHERE account_id = (SELECT owner_id FROM projects WHERE id = OLD.project_id${namedProject});
      END IF;
      RETURN OLD;
    END $$`,
];

const CONTENT = [
  ["projects", "owner_id"],
  ["feedback", "reviewer_id"],
  ["room_messages", "author_id"],
];

exports.up = async (knex) => {
  await knex.schema.alterTable("sessions", (t) => t.boolean("anonymous").notNullable().defaultTo(false));

  // The number others see as "Anonymous #1234". Random, so it says nothing about sign-up order.
  await knex.schema.alterTable("profiles", (t) => t.integer("anon_no").unique());
  await knex.raw(`
    UPDATE profiles p SET anon_no = n.anon_no
      FROM (SELECT account_id, a.anon_no
              FROM (SELECT account_id, row_number() OVER (ORDER BY random()) AS rn FROM profiles) r
              JOIN (SELECT g AS anon_no, row_number() OVER (ORDER BY random()) AS rn
                      FROM generate_series(1000, 99999) g) a USING (rn)) n
     WHERE n.account_id = p.account_id`);
  await knex.raw("ALTER TABLE profiles ALTER COLUMN anon_no SET NOT NULL");

  // Existing posts keep looking the way they did: anonymous unless the profile showed a name.
  for (const [table, author] of CONTENT) {
    await knex.schema.alterTable(table, (t) => t.boolean("anonymous").notNullable().defaultTo(false));
    await knex.raw(`UPDATE ${table} c SET anonymous = true FROM profiles p
                     WHERE p.account_id = c.${author} AND p.identity_mode <> 'named'`);
  }

  // A name someone had hidden must never become visible.
  await knex("profiles").where("identity_mode", "anonymous").update({ display_name: null });
  await knex.schema.alterTable("profiles", (t) => t.dropColumn("identity_mode"));
  await knex.raw("DROP TYPE identity_mode");
  await knex("profiles").update({ onboarded: true });

  // Anonymous posts don't add to the scores shown next to a name (that would link the two).
  for (const sql of SCORE_FUNCTIONS(" AND NOT anonymous", " AND NOT NEW.anonymous")) await knex.raw(sql);
};

exports.down = async (knex) => {
  for (const sql of SCORE_FUNCTIONS("", "")) await knex.raw(sql);
  await knex.raw("CREATE TYPE identity_mode AS ENUM ('anonymous', 'named')");
  await knex.schema.alterTable("profiles", (t) =>
    t.specificType("identity_mode", "identity_mode").notNullable().defaultTo(knex.raw("'anonymous'::identity_mode")),
  );
  await knex("profiles").whereNotNull("display_name").update({ identity_mode: "named" });
  await knex.schema.alterTable("profiles", (t) => t.dropColumn("anon_no"));
  for (const [table] of CONTENT) await knex.schema.alterTable(table, (t) => t.dropColumn("anonymous"));
  await knex.schema.alterTable("sessions", (t) => t.dropColumn("anonymous"));
};
