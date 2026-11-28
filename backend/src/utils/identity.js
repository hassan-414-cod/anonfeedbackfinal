// The two ways an account can appear: by name, or as "Anonymous #1234". Anything shown for an
// anonymous post comes from here only, so nothing else about the account can slip through.
const crypto = require("crypto");

const anonLabel = (anonNo) => `Anonymous #${anonNo}`;

const randomAnonNo = () => crypto.randomInt(1000, 100000);

const anonymousPerson = (anonNo, isMe) => ({
  handle: anonLabel(anonNo),
  anonymous_handle: anonLabel(anonNo),
  identity_mode: "anonymous",
  display_name: null,
  connection_status: isMe ? "self" : "none",
});

module.exports = { anonLabel, randomAnonNo, anonymousPerson };
