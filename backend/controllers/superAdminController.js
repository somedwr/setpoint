const crypto = require("crypto");
const mongoose = require("mongoose");
const Hospital = require("../models/Hospital");
const User = require("../models/User");
const Membership = require("../models/Membership");
const { cleanString, cleanEmail } = require("../utils/sanitize");
const { hashPassword } = require("../utils/password");
const { sendMail } = require("../utils/mailer");
const { generateToken, hashToken } = require("../utils/resetToken");

const INVITE_LIFETIME_MS = 24 * 60 * 60 * 1000; // 24 hours

async function createHospital(req, res) {
  try {
    const name = cleanString(req.body.name);
    if (!name) {
      return res.status(400).json({ message: "Hospital name is required." });
    }

    const hospital = await Hospital.create({
      name,
      address: cleanString(req.body.address) || undefined,
      city: cleanString(req.body.city) || undefined,
      phone: cleanString(req.body.phone) || undefined,
    });

    return res.status(201).json({ hospital });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A hospital with this name already exists." });
    }
    console.error("Create hospital error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function listHospitals(req, res) {
  try {
    const hospitals = await Hospital.find({ isActive: true }).sort({ name: 1 }).lean();

    const admins = await Membership.find({
      hospital: { $in: hospitals.map((h) => h._id) },
      role: "localAdmin",
      status: "approved",
    })
      .populate("user", "firstName lastName email")
      .lean();

    const result = hospitals.map((h) => ({
      ...h,
      localAdmins: admins
        .filter((a) => a.user && String(a.hospital) === String(h._id))
        .map((a) => ({
          membershipId: a._id,
          firstName: a.user.firstName,
          lastName: a.user.lastName,
          email: a.user.email,
        })),
    }));

    return res.json({ hospitals: result });
  } catch (err) {
    console.error("List hospitals error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function deleteHospital(req, res) {
  try {
    const { hospitalId } = req.params;
    if (!mongoose.isValidObjectId(hospitalId)) {
      return res.status(400).json({ message: "Invalid hospital id." });
    }

    const hospital = await Hospital.findOneAndUpdate(
      { _id: hospitalId, isActive: true },
      { isActive: false },
      { new: true }
    );
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found." });
    }

    return res.json({ message: "Hospital deleted." });
  } catch (err) {
    console.error("Delete hospital error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function appointLocalAdmin(req, res) {
  try {
    const { hospitalId } = req.params;
    if (!mongoose.isValidObjectId(hospitalId)) {
      return res.status(400).json({ message: "Invalid hospital id." });
    }

    const hospital = await Hospital.findById(hospitalId);
    if (!hospital || !hospital.isActive) {
      return res.status(404).json({ message: "Hospital not found." });
    }

    const email = cleanEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: "A valid email is required." });
    }

    let user = await User.findOne({ email });
    let inviteToken = null;

    if (user) {
      // Only staff accounts can become local admins.
      if (user.role !== "staff") {
        return res.status(409).json({
          message: "This email belongs to a patient or super admin account. Use a staff account.",
        });
      }
    } else {
      const firstName = cleanString(req.body.firstName);
      const lastName = cleanString(req.body.lastName);
      if (!firstName || !lastName) {
        return res.status(400).json({
          message: "First name and last name are required to create a new account.",
        });
      }

      // Unguessable placeholder password; the person sets a real one via the emailed link.
      const placeholder = crypto.randomBytes(32).toString("hex");
      inviteToken = generateToken();

      user = await User.create({
        firstName,
        lastName,
        email,
        role: "staff",
        passwordHash: await hashPassword(placeholder),
        resetTokenHash: hashToken(inviteToken),
        resetTokenExpires: new Date(Date.now() + INVITE_LIFETIME_MS),
      });
    }

    // Create the membership, or upgrade an existing one for this hospital.
    await Membership.findOneAndUpdate(
      { user: user._id, hospital: hospital._id },
      {
        $set: {
          role: "localAdmin",
          status: "approved",
          specialty: null,
          reviewedBy: req.user._id,
          reviewedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    if (inviteToken) {
      const link = `${process.env.FRONTEND_URL}/reset-password?token=${inviteToken}`;
      await sendMail({
        to: email,
        subject: "Your SetPoint account",
        text: `You have been appointed local administrator of ${hospital.name}.\n\nSet your password here (valid for 24 hours):\n\n${link}`,
      });
    } else {
      await sendMail({
        to: email,
        subject: "You are now a local administrator on SetPoint",
        text: `You have been appointed local administrator of ${hospital.name}. Log in to SetPoint to manage it.`,
      });
    }

    return res.status(201).json({
      message: "Local administrator appointed.",
      localAdmin: { firstName: user.firstName, lastName: user.lastName, email },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Appoint local admin error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

module.exports = { createHospital, listHospitals, deleteHospital, appointLocalAdmin };