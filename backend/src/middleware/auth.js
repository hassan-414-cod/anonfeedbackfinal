const { ApiError } = require("../utils/errors");
const { userFromRequest, keepSessionAlive } = require("../services/auth");

/** Attach req.user (or null) on every request. */
async function loadUser(req, res, next) {
  try {
    req.user = await userFromRequest(req);
    await keepSessionAlive(req, res, req.user);
    next();
  } catch (e) {
    next(e);
  }
}

function requireUser(req, _res, next) {
  if (!req.user) return next(new ApiError(401, "unauthenticated", "Please log in first."));
  next();
}

/** Things that would tie the anonymous identity to the name: not available while anonymous. */
function requireNamed(req, _res, next) {
  if (!req.user) return next(new ApiError(401, "unauthenticated", "Please log in first."));
  if (req.user.anonymous) {
    return next(new ApiError(403, "anonymous_session", "You're anonymous. Log in with your name to use this."));
  }
  next();
}

function requireStaff(req, _res, next) {
  if (!req.user) return next(new ApiError(401, "unauthenticated", "Please log in first."));
  if (req.user.role === "user") return next(new ApiError(403, "forbidden", "Moderators only."));
  next();
}

module.exports = { loadUser, requireUser, requireNamed, requireStaff };
