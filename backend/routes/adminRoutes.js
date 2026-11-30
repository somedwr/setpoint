const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const { createHospital, listHospitals, createStaff } = require("../controllers/adminController");

const router = express.Router();

router.use(requireAuth, requireRole("admin"));

router.post("/hospitals", createHospital);
router.get("/hospitals", listHospitals);
router.post("/staff", createStaff);

module.exports = router;