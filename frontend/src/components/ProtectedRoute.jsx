import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getEffectiveRole } from "../utils/roles";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p style={{ padding: 24 }}>Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(getEffectiveRole(user))) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}