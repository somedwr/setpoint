const Membership = require("../models/Membership");

async function buildUserPayload(user) {
  const memberships = await Membership.find({
    user: user._id,
    status: { $in: ["pending", "approved"] },
  }).populate("hospital", "name city isActive");

  return {
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    memberships: memberships
      .filter((m) => m.hospital && m.hospital.isActive)
      .map((m) => ({
        id: m._id,
        role: m.role,
        status: m.status,
        hospital: { id: m.hospital._id, name: m.hospital.name },
      })),
  };
}

module.exports = { buildUserPayload };