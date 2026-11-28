// Outgoing email. With SMTP_* set in backend/.env it is really sent; without it (development
// only) the message is printed in this console instead.
const nodemailer = require("nodemailer");
const env = require("../config/env");

const transport = env.smtp
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

async function send(to, subject, text) {
  if (transport) return transport.sendMail({ from: env.smtp.from, to, subject, text });
  if (env.isProd) throw new Error("SMTP is not configured.");
  console.log(`[mail] to=${to} | ${subject} | ${text.replace(/\s*\n+\s*/g, " ")}`);
}

const sendSignupCode = (to, code) =>
  send(to, `${code} is your Anon-Feedback code`, `Your verification code is ${code}\nIt works for 10 minutes. If you didn't sign up, ignore this email.`);

const sendResetLink = (to, link) =>
  send(to, "Reset your Anon-Feedback password", `Set a new password here:\n${link}\nThe link works once, for 7 days. If you didn't ask for it, ignore this email.`);

module.exports = { sendSignupCode, sendResetLink };
