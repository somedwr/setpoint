const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const {
  createHospital,
  listHospitals,
  deleteHospital,
  appointLocalAdmin,
} = require("../controllers/superAdminController");

const router = express.Router();

router.use(requireAuth, requireRole("superAdmin"));

router.post("/hospitals", createHospital);
router.get("/hospitals", listHospitals);
router.delete("/hospitals/:hospitalId", deleteHospital);
router.post("/hospitals/:hospitalId/local-admins", appointLocalAdmin);

module.exports = router;