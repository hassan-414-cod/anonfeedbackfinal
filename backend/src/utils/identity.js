// The two ways an account can appear: by name, or as "Anonymous#1234". Anything shown for an
// anonymous post comes from here only, so nothing else about the account can slip through.
const crypto = require("crypto");

const anonLabel = (anonNo) => `Anonymous#${anonNo}`;

/** A random number of random length (2 to 9 digits): room for hundreds of millions of accounts. */
const randomAnonNo = () => {
  const digits = crypto.randomInt(2, 10);
  return crypto.randomInt(10 ** (digits - 1), 10 ** digits);
};

const anonymousPerson = (anonNo, isMe) => ({
  handle: anonLabel(anonNo),
  anonymous_handle: anonLabel(anonNo),
  identity_mode: "anonymous",
  display_name: null,
  connection_status: isMe ? "self" : "none",
});

/**
 * What a downloaded file is called: who posted it and the project title. The name the file had on
 * the uploader's computer is never shown, as it often says who they are.
 */
function downloadName({ anonymous, anonNo, name, title, extension }) {
  const who = anonymous ? `Anonymous-${anonNo}` : name.trim().replace(/\s+/g, "-");
  const what = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return `${who}${what ? ` - ${what}` : ""}${extension}`;
}

module.exports = { anonLabel, randomAnonNo, anonymousPerson, downloadName };
