const mongoose = require("mongoose");

const ROLES = ["patient", "doctor", "reception", "admin"];

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "patient" },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", default: null },
    isActive: { type: Boolean, default: true },

    // Used in later steps (2FA and password reset)
    twoFactorCodeHash: { type: String, select: false },
    twoFactorExpires: { type: Date, select: false },
    twoFactorAttempts: { type: Number, default: 0, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;