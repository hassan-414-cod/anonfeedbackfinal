const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env"), quiet: true });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy backend/.env.example to backend/.env and fill it in.");
  process.exit(1);
}

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, TRUST_PROXY } = process.env;
const isProd = process.env.NODE_ENV === "production";

module.exports = {
  port: Number(process.env.PORT) || 4000,
  // Only reachable from this machine unless told otherwise: the frontend server forwards to it.
  host: process.env.HOST || "localhost",
  // Number of reverse proxies in front that pass on the real client address (0 = none).
  // A live server is expected to have one, so that is the default in production.
  trustProxy: TRUST_PROXY ? Number(TRUST_PROXY) || 0 : isProd ? 1 : 0,
  mailsPerDevice: Number(process.env.MAILS_PER_DEVICE_PER_HOUR) || 30,
  smtp:
    SMTP_HOST && SMTP_USER && SMTP_PASS
      ? { host: SMTP_HOST, port: Number(SMTP_PORT) || 465, user: SMTP_USER, pass: SMTP_PASS, from: MAIL_FROM || SMTP_USER }
      : null,
  isProd,
  frontendOrigins: (process.env.FRONTEND_ORIGIN || "http://localhost:3000").split(",").map((s) => s.trim()),
  uploadDir: path.resolve(__dirname, "../..", process.env.UPLOAD_DIR || "uploads"),
  demoBilling: process.env.DEMO_BILLING === "true",
};
