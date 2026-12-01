import { useAuth } from "../context/useAuth";
import { getEffectiveRole } from "../utils/roles";
import {
  ApplicantDashboard,
  DoctorDashboard,
  LocalAdminDashboard,
  PatientDashboard,
  ReceptionDashboard,
  SuperAdminDashboard,
} from "./RoleDashboards";

const DASHBOARDS = {
  patient: PatientDashboard,
  doctor: DoctorDashboard,
  reception: ReceptionDashboard,
  localAdmin: LocalAdminDashboard,
  superAdmin: SuperAdminDashboard,
  applicant: ApplicantDashboard,
};

export default function DashboardPage() {
  const { user } = useAuth();
  const Dashboard = DASHBOARDS[getEffectiveRole(user)];
  return Dashboard ? <Dashboard /> : <p>Unknown role.</p>;
}