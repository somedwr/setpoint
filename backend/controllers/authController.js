const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { cleanString, cleanEmail } = require("../utils/sanitize");
const { hashPassword, verifyPassword, isStrongPassword } = require("../utils/password");
const { sendMail } = require("../utils/mailer");
const { TOKEN_LIFETIME_MS, generateToken, hashToken } = require("../utils/resetToken");
const {
  CODE_LIFETIME_MS,
  MAX_ATTEMPTS,
  generateCode,
  hashCode,
  codesMatch,
} = require("../utils/twoFactor");

async function signup(req, res) {
  try {
    const firstName = cleanString(req.body.firstName);
    const lastName = cleanString(req.body.lastName);
    const email = cleanEmail(req.body.email);
    const password = req.body.password;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: "First name, last name and a valid email are required." });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: "Password must be 8-72 characters and contain at least one letter and one number.",
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      firstName,
      lastName,
      email,
      passwordHash,
      role: "patient",
    });

    return res.status(201).json({
      message: "Account created.",
      user: { id: user._id, firstName, lastName, email, role: user.role },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}
async function login(req, res) {
  try {
    const email = cleanEmail(req.body.email);
    const password = req.body.password;

    if (!email || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordOk = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !passwordOk || !user.isActive) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const code = generateCode();
    user.twoFactorCodeHash = hashCode(code);
    user.twoFactorExpires = new Date(Date.now() + CODE_LIFETIME_MS);
    user.twoFactorAttempts = 0;
    await user.save();

    await sendMail({
      to: user.email,
      subject: "Your SetPoint verification code",
      text: `Your verification code is ${code}. It expires in 10 minutes. If you did not try to log in, ignore this email.`,
    });

    return res.json({ twoFactorRequired: true, message: "Verification code sent to your email." });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function verifyTwoFactor(req, res) {
  try {
    const email = cleanEmail(req.body.email);
    const code = cleanString(req.body.code);

    if (!email || !code) {
      return res.status(400).json({ message: "Email and code are required." });
    }

    const user = await User.findOne({ email }).select(
      "+twoFactorCodeHash +twoFactorExpires +twoFactorAttempts"
    );

    const invalid = { message: "Invalid or expired code." };

    if (!user || !user.twoFactorCodeHash || !user.twoFactorExpires) {
      return res.status(401).json(invalid);
    }
    if (user.twoFactorExpires < new Date() || user.twoFactorAttempts >= MAX_ATTEMPTS) {
      return res.status(401).json(invalid);
    }

    if (!codesMatch(code, user.twoFactorCodeHash)) {
      user.twoFactorAttempts += 1;
      await user.save();
      return res.status(401).json(invalid);
    }

    user.twoFactorCodeHash = undefined;
    user.twoFactorExpires = undefined;
    user.twoFactorAttempts = 0;
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        hospital: user.hospital,
      },
    });
  } catch (err) {
    console.error("2FA error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

async function me(req, res) {
  const u = req.user;
  return res.json({
    user: {
      id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      hospital: u.hospital,
    },
  });
}

async function forgotPassword(req, res) {
  const genericReply = {
    message: "If an account with that email exists, a reset link has been sent.",
  };

  try {
    const email = cleanEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: "A valid email is required." });
    }

    const user = await User.findOne({ email });

    if (user && user.isActive) {
      const token = generateToken();
      user.resetTokenHash = hashToken(token);
      user.resetTokenExpires = new Date(Date.now() + TOKEN_LIFETIME_MS);
      await user.save();

      const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
      await sendMail({
        to: user.email,
        subject: "Reset your SetPoint password",
        text: `Use this link to choose a new password (valid for 15 minutes):\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
      });
    }

    return res.json(genericReply);
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.json(genericReply);
  }
}

async function resetPassword(req, res) {
  try {
    const token = cleanString(req.body.token);
    const newPassword = req.body.newPassword;

    if (!token) {
      return res.status(400).json({ message: "Reset token is required." });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message: "Password must be 8-72 characters and contain at least one letter and one number.",
      });
    }

    const user = await User.findOne({
      resetTokenHash: hashToken(token),
      resetTokenExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "This reset link is invalid or has expired." });
    }

    user.passwordHash = await hashPassword(newPassword);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    user.twoFactorCodeHash = undefined;
    user.twoFactorExpires = undefined;
    user.twoFactorAttempts = 0;
    await user.save();

    return res.json({ message: "Password updated. You can now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

module.exports = { signup, login, verifyTwoFactor, forgotPassword, resetPassword, me };