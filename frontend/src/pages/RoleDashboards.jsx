import { useEffect, useState } from "react";
import api from "../api";
import CardGrid from "../components/CardGrid";
import { useAuth } from "../context/useAuth";
import { getActiveMembership } from "../utils/roles";

function Greeting({ subtitle }) {
  const { user } = useAuth();
  return (
    <div className="page-header">
      <h1>
        Welcome, {user.firstName} {user.lastName}
      </h1>
      <p className="muted">{subtitle}</p>
    </div>
  );
}

export function PatientDashboard() {
  return (
    <div>
      <Greeting subtitle="Book and manage your appointments." />
      <CardGrid
        cards={[
          { to: "/appointments/new", title: "Book an appointment", description: "Find a doctor and choose a time." },
          { to: "/appointments", title: "My appointments", description: "View, reschedule or cancel." },
        ]}
      />
    </div>
  );
}

export function DoctorDashboard() {
  const { user } = useAuth();
  const hospital = getActiveMembership(user).hospital.name;
  return (
    <div>
      <Greeting subtitle={`Doctor at ${hospital}. Manage your agenda and availability.`} />
      <CardGrid
        cards={[
          { to: "/agenda", title: "My agenda", description: "See today's and upcoming appointments." },
          { to: "/availability", title: "Availability", description: "Set your weekly hours and time off." },
        ]}
      />
    </div>
  );
}

export function ReceptionDashboard() {
  const { user } = useAuth();
  const hospital = getActiveMembership(user).hospital.name;
  return (
    <div>
      <Greeting subtitle={`Reception at ${hospital}. Help patients at the front desk.`} />
      <CardGrid
        cards={[
          { to: "/reception/book", title: "Book for a patient", description: "Create an appointment on their behalf." },
          { to: "/reception/appointments", title: "Appointments", description: "Browse and manage appointments." },
        ]}
      />
    </div>
  );
}

export function LocalAdminDashboard() {
  const { user } = useAuth();
  const hospital = getActiveMembership(user).hospital.name;
  return (
    <div>
      <Greeting subtitle={`Local administrator of ${hospital}.`} />
      <CardGrid
        cards={[
          { to: "/local/specialties", title: "Specialties", description: "Define the specialties offered here." },
          { to: "/local/staff", title: "Staff", description: "Manage doctors and reception staff." },
          { to: "/local/requests", title: "Requests", description: "Review staff applications to join." },
        ]}
      />
    </div>
  );
}

export function ApplicantDashboard() {
  const { user } = useAuth();
  const pending = user.memberships.filter((m) => m.status === "pending");

  return (
    <div>
      <Greeting subtitle="Your account is ready. Apply to a hospital to start working." />
      <div className="panel">
        <h2>Your applications</h2>
        {pending.length === 0 ? (
          <p className="muted">You have not applied to any hospital yet.</p>
        ) : (
          <ul>
            {pending.map((m) => (
              <li key={m.id}>
                {m.hospital.name} <span className="pill">Pending review</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <CardGrid
        cards={[
          { to: "/apply", title: "Find a hospital", description: "Browse hospitals and apply to join." },
        ]}
      />
    </div>
  );
}

export function SuperAdminDashboard() {
  const [hospitalCount, setHospitalCount] = useState(null);

  useEffect(() => {
    api
      .get("/superadmin/hospitals")
      .then((res) => setHospitalCount(res.data.hospitals.length))
      .catch(() => setHospitalCount("?"));
  }, []);

  return (
    <div>
      <Greeting subtitle="Manage hospitals and their local administrators." />
      <div className="stat">
        <span className="stat-number">{hospitalCount ?? "..."}</span>
        <span className="muted">hospitals in the system</span>
      </div>
      <CardGrid
        cards={[
          { to: "/superadmin/hospitals", title: "Hospitals", description: "Add, delete, and appoint local admins." },
        ]}
      />
    </div>
  );
}