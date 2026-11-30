const crypto = require("crypto");

const CODE_LIFETIME_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

function generateCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashCode(code) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function codesMatch(plainCode, storedHash) {
  const a = Buffer.from(hashCode(plainCode), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { CODE_LIFETIME_MS, MAX_ATTEMPTS, generateCode, hashCode, codesMatch };