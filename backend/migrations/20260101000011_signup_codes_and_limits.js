// Email verification before an account exists, sign-in limits, sliding "remember me" sessions,
// and anonymous numbers that are handed out on the first anonymous log in.
const crypto = require("crypto");

// A random number of random length (2 to 9 digits).
const randomNo = () => {
  const digits = crypto.randomInt(2, 10);
  return crypto.randomInt(10 ** (digits - 1), 10 ** digits);
};

exports.up = async (knex) => {
  await knex.raw("ALTER TABLE profiles ALTER COLUMN anon_no DROP NOT NULL");

  // Accounts that have already appeared anonymously get a new-style number; the rest get one later.
  const used = await knex("profiles")
    .whereIn("account_id", function () {
      this.select("owner_id").from("projects").where("anonymous", true)
        .union(function () { this.select("reviewer_id").from("feedback").where("anonymous", true); })
        .union(function () { this.select("author_id").from("room_messages").where("anonymous", true); })
        .union(function () { this.select("account_id").from("sessions").where("anonymous", true); });
    })
    .select("account_id");
  await knex("profiles").update({ anon_no: null });
  const taken = new Set();
  for (const { account_id } of used) {
    let n = randomNo();
    while (taken.has(n)) n = randomNo();
    taken.add(n);
    await knex("profiles").where({ account_id }).update({ anon_no: n });
  }

  await knex.schema.alterTable("sessions", (t) => t.boolean("remember").notNullable().defaultTo(false));

  // A sign up that is waiting for its emailed code. No account exists until the code is entered.
  await knex.schema.createTable("pending_signups", (t) => {
    t.text("ticket_hash").primary(); // the ticket itself is only held by the browser that signed up
    t.specificType("email", "citext").notNullable().unique();
    t.text("name").notNullable();
    t.text("password_hash").notNullable();
    t.text("code_hash").notNullable();
    t.timestamp("expires_at", { useTz: true }).notNullable(); // of the code
    t.integer("attempts").notNullable().defaultTo(0); // wrong or right, on the current code
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // Per email: wrong passwords, wrong codes and code resends. Survives restarts.
  await knex.schema.createTable("auth_limits", (t) => {
    t.specificType("email", "citext").notNullable();
    t.text("kind").notNullable(); // password | code | resend
    t.integer("count").notNullable().defaultTo(0);
    t.integer("level").notNullable().defaultTo(0); // how many times locked so far
    t.timestamp("locked_until", { useTz: true });
    t.primary(["email", "kind"]);
  });

  // Reset links requested (also for unknown emails, so the answer is the same for everyone).
  await knex.schema.createTable("reset_requests", (t) => {
    t.bigIncrements("id");
    t.specificType("email", "citext").notNullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["email", "created_at"]);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists("reset_requests");
  await knex.schema.dropTableIfExists("auth_limits");
  await knex.schema.dropTableIfExists("pending_signups");
  await knex.schema.alterTable("sessions", (t) => t.dropColumn("remember"));
  const missing = await knex("profiles").whereNull("anon_no").select("account_id");
  for (const { account_id } of missing) {
    await knex("profiles").where({ account_id }).update({ anon_no: crypto.randomInt(1e9, 2e9) });
  }
  await knex.raw("ALTER TABLE profiles ALTER COLUMN anon_no SET NOT NULL");
};
