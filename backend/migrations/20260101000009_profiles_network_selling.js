// Profiles (named or anonymous), connections, direct messages, and project visibility / selling.
exports.up = async (knex) => {
  await knex.raw("CREATE TYPE identity_mode      AS ENUM ('anonymous', 'named')");
  await knex.raw("CREATE TYPE project_visibility AS ENUM ('public', 'private')");
  await knex.raw("CREATE TYPE connection_state   AS ENUM ('pending', 'accepted')");

  await knex.schema.alterTable("profiles", (t) => {
    t.specificType("identity_mode", "identity_mode").notNullable().defaultTo(knex.raw("'anonymous'::identity_mode"));
    t.string("display_name", 60); // shown to others only when identity_mode = 'named'
    t.text("field");
    t.string("headline", 60);
    t.string("company", 60);
    t.string("bio", 300);
    t.boolean("onboarded").notNullable().defaultTo(false);
  });
  // Accounts that already exist are not forced through onboarding.
  await knex("profiles").update({ onboarded: true });

  await knex.schema.alterTable("projects", (t) => {
    t.specificType("visibility", "project_visibility").notNullable().defaultTo(knex.raw("'public'::project_visibility"));
    t.boolean("for_sale").notNullable().defaultTo(false);
    t.decimal("price", 12, 2); // null = price on request
    t.specificType("currency", "char(3)").notNullable().defaultTo("USD");
  });
  await knex.raw("ALTER TABLE projects ADD CONSTRAINT projects_price_nonneg CHECK (price IS NULL OR price >= 0)");

  await knex.schema.createTable("connections", (t) => {
    t.uuid("requester_id").notNullable().references("id").inTable("accounts").onDelete("CASCADE");
    t.uuid("addressee_id").notNullable().references("id").inTable("accounts").onDelete("CASCADE");
    t.specificType("status", "connection_state").notNullable().defaultTo(knex.raw("'pending'::connection_state"));
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.primary(["requester_id", "addressee_id"]);
    t.index("addressee_id");
  });
  await knex.raw("ALTER TABLE connections ADD CONSTRAINT connections_not_self CHECK (requester_id <> addressee_id)");
  // One row per pair, whoever asked first.
  await knex.raw("CREATE UNIQUE INDEX connections_pair_idx ON connections (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id))");

  await knex.schema.createTable("conversations", (t) => {
    t.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    t.uuid("user_a").notNullable().references("id").inTable("accounts").onDelete("CASCADE");
    t.uuid("user_b").notNullable().references("id").inTable("accounts").onDelete("CASCADE");
    t.timestamp("last_message_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.unique(["user_a", "user_b"]);
    t.index("user_b");
  });
  await knex.raw("ALTER TABLE conversations ADD CONSTRAINT conversations_ordered CHECK (user_a < user_b)");

  await knex.schema.createTable("direct_messages", (t) => {
    t.bigIncrements("id");
    t.uuid("conversation_id").notNullable().references("id").inTable("conversations").onDelete("CASCADE");
    t.uuid("sender_id").notNullable().references("id").inTable("accounts").onDelete("CASCADE");
    t.text("body").notNullable();
    t.uuid("project_id").references("id").inTable("projects").onDelete("SET NULL"); // "Contact seller"
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp("read_at", { useTz: true });
    t.index(["conversation_id", "id"]);
  });
  await knex.raw("ALTER TABLE direct_messages ADD CONSTRAINT direct_messages_body_len CHECK (char_length(body) BETWEEN 1 AND 2000)");
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists("direct_messages");
  await knex.schema.dropTableIfExists("conversations");
  await knex.schema.dropTableIfExists("connections");
  await knex.raw("ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_price_nonneg");
  await knex.schema.alterTable("projects", (t) => t.dropColumns("visibility", "for_sale", "price", "currency"));
  await knex.schema.alterTable("profiles", (t) =>
    t.dropColumns("identity_mode", "display_name", "field", "headline", "company", "bio", "onboarded"),
  );
  for (const type of ["connection_state", "project_visibility", "identity_mode"]) await knex.raw(`DROP TYPE IF EXISTS ${type}`);
};
