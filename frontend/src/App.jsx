import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import ComingSoonPage from "./pages/ComingSoonPage";
import DashboardPage from "./pages/DashboardPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import LoginPage from "./pages/LoginPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SignupPage from "./pages/SignupPage";
import HospitalsPage from "./pages/superadmin/HospitalsPage";

function only(roles, element) {
  return <ProtectedRoute allowedRoles={roles}>{element}</ProtectedRoute>;
}

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Logged-in pages share the navbar layout */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Patient */}
        <Route path="/appointments/new" element={only(["patient"], <ComingSoonPage title="Book an appointment" />)} />
        <Route path="/appointments" element={only(["patient"], <ComingSoonPage title="My appointments" />)} />

        {/* Doctor */}
        <Route path="/agenda" element={only(["doctor"], <ComingSoonPage title="My agenda" />)} />
        <Route path="/availability" element={only(["doctor"], <ComingSoonPage title="Availability" />)} />

        {/* Reception */}
        <Route path="/reception/book" element={only(["reception"], <ComingSoonPage title="Book for a patient" />)} />
        <Route path="/reception/appointments" element={only(["reception"], <ComingSoonPage title="Appointments" />)} />

        {/* Local admin */}
        <Route path="/local/specialties" element={only(["localAdmin"], <ComingSoonPage title="Specialties" />)} />
        <Route path="/local/staff" element={only(["localAdmin"], <ComingSoonPage title="Staff" />)} />
        <Route path="/local/requests" element={only(["localAdmin"], <ComingSoonPage title="Requests" />)} />

        {/* Staff waiting to join a hospital */}
        <Route path="/apply" element={only(["applicant"], <ComingSoonPage title="Find a hospital" />)} />

        {/* Super admin */}
        <Route path="/superadmin/hospitals" element={only(["superAdmin"], <HospitalsPage />)} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}