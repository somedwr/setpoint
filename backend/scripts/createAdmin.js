require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const { hashPassword, isStrongPassword } = require("../utils/password");
const { cleanEmail } = require("../utils/sanitize");

async function main() {
  const [emailArg, firstName, lastName, password] = process.argv.slice(2);
  const email = cleanEmail(emailArg);

  if (!email || !firstName || !lastName || !isStrongPassword(password)) {
    console.log("Usage: node scripts/createAdmin.js email firstName lastName password");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  if (await User.findOne({ email })) {
    console.log("A user with this email already exists.");
  } else {
    await User.create({
      firstName,
      lastName,
      email,
      role: "admin",
      passwordHash: await hashPassword(password),
    });
    console.log("Admin created:", email);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});