const mongoose = require("mongoose");

const specialtySchema = new mongoose.Schema(
  {
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// A hospital cannot list the same specialty twice.
specialtySchema.index({ hospital: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Specialty", specialtySchema);