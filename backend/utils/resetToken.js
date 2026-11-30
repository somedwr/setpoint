const crypto = require("crypto");

const TOKEN_LIFETIME_MS = 15 * 60 * 1000; // 15 minutes

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = { TOKEN_LIFETIME_MS, generateToken, hashToken };