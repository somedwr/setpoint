export const ROLE_LABELS = {
  patient: "Patient",
  doctor: "Doctor",
  reception: "Reception",
  localAdmin: "Local Admin",
  superAdmin: "Super Admin",
  applicant: "Staff",
};

export const NAV_LINKS = {
  patient: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/appointments/new", label: "Book appointment" },
    { to: "/appointments", label: "My appointments" },
  ],
  doctor: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/agenda", label: "My agenda" },
    { to: "/availability", label: "Availability" },
  ],
  reception: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/reception/book", label: "Book for a patient" },
    { to: "/reception/appointments", label: "Appointments" },
  ],
  localAdmin: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/local/specialties", label: "Specialties" },
    { to: "/local/staff", label: "Staff" },
    { to: "/local/requests", label: "Requests" },
  ],
  superAdmin: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/superadmin/hospitals", label: "Hospitals" },
  ],
  applicant: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/apply", label: "Find a hospital" },
  ],
};