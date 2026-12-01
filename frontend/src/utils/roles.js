export function getActiveMembership(user) {
  return user.memberships?.find((m) => m.status === "approved") || null;
}

export function getEffectiveRole(user) {
  if (!user) return null;
  if (user.role === "superAdmin" || user.role === "patient") return user.role;
  const active = getActiveMembership(user);
  return active ? active.role : "applicant";
}