const express = require("express");
const {
  signup,
  login,
  verifyTwoFactor,
  forgotPassword,
  resetPassword,
  me,
} = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/verify-2fa", verifyTwoFactor);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/me", requireAuth, me);

module.exports = router;