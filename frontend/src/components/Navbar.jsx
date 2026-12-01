import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { NAV_LINKS, ROLE_LABELS } from "../config/navLinks";
import { getActiveMembership, getEffectiveRole } from "../utils/roles";

export default function Navbar() {
  const { user, logout } = useAuth();
  const role = getEffectiveRole(user);
  const membership = getActiveMembership(user);
  const links = NAV_LINKS[role] || [];

  return (
    <header className={`navbar navbar-${role}`}>
      <div className="navbar-brand">SetPoint</div>

      <nav className="navbar-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="navbar-user">
        {membership && <span>{membership.hospital.name}</span>}
        <span className="role-badge">{ROLE_LABELS[role]}</span>
        <span>{user.firstName}</span>
        <button className="btn-link" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}