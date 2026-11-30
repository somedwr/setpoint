const crypto = require("crypto");
const mongoose = require("mongoose");
const Hospital = require("../models/Hospital");
const User = require("../models/User");
const { cleanString, cleanEmail } = require("../utils/sanitize");
const { hashPassword } = require("../utils/password");
const { sendMail } = require("../utils/mailer");
const { generateToken, hashToken } = require("../utils/resetToken");

const INVITE_LIFETIME_MS = 24 * 60 * 60 * 1000; // 24 hours
const STAFF_ROLES = ["doctor", "reception"];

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
    const hospitals = await Hospital.find().sort({ name: 1 });
    return res.json({ hospitals });
  } catch (err) {
    console.error("List hospitals error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function createStaff(req, res) {
  try {
    const firstName = cleanString(req.body.firstName);
    const lastName = cleanString(req.body.lastName);
    const email = cleanEmail(req.body.email);
    const role = cleanString(req.body.role);
    const hospitalId = cleanString(req.body.hospitalId);

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "First name, last name and a valid email are required." });
    }
    if (!STAFF_ROLES.includes(role)) {
      return res.status(400).json({ message: "Role must be doctor or reception." });
    }
    if (!hospitalId || !mongoose.isValidObjectId(hospitalId)) {
      return res.status(400).json({ message: "A valid hospital is required." });
    }

    const hospital = await Hospital.findById(hospitalId);
    if (!hospital || !hospital.isActive) {
      return res.status(400).json({ message: "Hospital not found." });
    }

    if (await User.findOne({ email })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // The account gets an unguessable placeholder password.
    // The person sets their real password through the emailed link.
    const placeholder = crypto.randomBytes(32).toString("hex");
    const token = generateToken();

    const user = await User.create({
      firstName,
      lastName,
      email,
      role,
      hospital: hospital._id,
      passwordHash: await hashPassword(placeholder),
      resetTokenHash: hashToken(token),
      resetTokenExpires: new Date(Date.now() + INVITE_LIFETIME_MS),
    });

    const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendMail({
      to: email,
      subject: "Your SetPoint account",
      text: `An account was created for you at ${hospital.name} as ${role}.\n\nSet your password here (valid for 24 hours):\n\n${link}`,
    });

    return res.status(201).json({
      user: { id: user._id, firstName, lastName, email, role, hospital: hospital._id },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Create staff error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

module.exports = { createHospital, listHospitals, createStaff };