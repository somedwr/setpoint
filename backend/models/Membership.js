const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: true },
    role: { type: String, enum: ["doctor", "reception", "localAdmin"], required: true },
    specialty: { type: mongoose.Schema.Types.ObjectId, ref: "Specialty", default: null },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "removed"],
      default: "pending",
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One membership per person per hospital.
membershipSchema.index({ user: 1, hospital: 1 }, { unique: true });

module.exports = mongoose.model("Membership", membershipSchema);