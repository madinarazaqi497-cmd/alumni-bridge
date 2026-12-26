// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const links = [
  { to: "/", label: "Pulse", end: true },
  { to: "/mentors", label: "Find a mentor" },
  { to: "/inbox", label: "Requests", needsLogin: true },
  { to: "/profile", label: "Mentor profile", role: "alumnus" }
];

export default function NavRail() {
  const { user, signOut } = useAuth();
  const visible = links.filter((l) => (l.role ? user?.role === l.role : !l.needsLogin || user));

  return (
    <aside className="nav-rail">
      <div className="nav-brand">
        <span className="nav-logo">AB</span>
        <div>
          <strong>Alumni Bridge</strong>
          <small>Satbayev mentorship</small>
        </div>
      </div>
      <nav>
        {visible.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
            {l.label}
          </NavLink>
        ))}
        {!user && <NavLink to="/login" className="nav-link">Log in / Register</NavLink>}
      </nav>
      {user && (
        <div className="nav-user">
          <strong>{user.fullName}</strong>
          <small>{user.role}</small>
          <button className="btn" onClick={signOut}>Log out</button>
        </div>
      )}
    </aside>
  );
}
