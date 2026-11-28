// Remove the demo accounts (and everything they own), then seed them again.
const knex = require("knex")(require("../knexfile"));
const storage = require("../src/services/storage");
const demo = require("../seeds/02_demo_data");

(async () => {
  const accounts = await knex("accounts").whereILike("email", "%@demo.test").select("id");
  const ids = accounts.map((a) => a.id);
  const files = await knex("project_files as f")
    .join("projects as p", "p.id", "f.project_id")
    .whereIn("p.owner_id", ids)
    .select("f.storage_key");

  await knex("accounts").whereIn("id", ids).del();
  await Promise.all(files.map((f) => storage.removeFile(f.storage_key).catch(() => {})));
  console.log(`removed ${ids.length} demo accounts`);

  await demo.seed(knex);
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => knex.destroy());
