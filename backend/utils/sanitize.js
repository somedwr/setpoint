function cleanString(value) {
  if (typeof value !== "string") return null;
  return value.trim();
}

function cleanEmail(value) {
  const text = cleanString(value);
  if (!text) return null;
  const email = text.toLowerCase();
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email) ? email : null;
}

module.exports = { cleanString, cleanEmail };