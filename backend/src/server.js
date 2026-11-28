const env = require("./config/env");
const db = require("./db");
const app = require("./app");

const server = app.listen(env.port, env.host, () => {
  console.log(`AnonFeedback API listening on http://localhost:${env.port}`);
});

function shutdown() {
  server.close(() => db.destroy().finally(() => process.exit(0)));
  // Don't let a slow or kept-alive connection hold the port forever.
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
