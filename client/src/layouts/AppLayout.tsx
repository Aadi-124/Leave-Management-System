
import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  LayoutDashboard,
  FileText,
  PlusCircle,
  User,
  Menu,
  X,
  LogOut
} from "lucide-react";
import { useState } from "react";
import { useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { getCurrentUser, getToken, logout } from "../api";

const links = [
  { to: "/", label: "Who's out", icon: LayoutDashboard },
  { to: "/calendar", label: "Leave calendar", icon: CalendarDays },
  { to: "/my-leaves", label: "My leave", icon: FileText },
  { to: "/apply", label: "Add leave", icon: PlusCircle },
  { to: "/profile", label: "Profile", icon: User }
];

export default function AppLayout() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
const [theme, setTheme] = useState(
  localStorage.getItem("theme") || "light"
);

useEffect(() => {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}, [theme]);

function toggleTheme() {
  setTheme(theme === "light" ? "dark" : "light");
}

  function signOut() {
    logout();
    navigate("/login");
  }

  // Not signed in: go to the login page
  const user = getCurrentUser();

  if (!getToken() || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>

        <div className="brand">
          <span className="brand-mark">
            <CalendarDays size={22} />
          </span>

          <span className="brand-text">
            <b className="brand-name">Daylight</b>
            <small className="brand-tagline">Leave management</small>
          </span>

          <button className="mobile-close icon-button" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={20} />
              <span className="nav-link-text">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>

          <div className="user-meta">
            <b className="user-name">{user.name}</b>
            <small className="user-role">{user.role}{user.department ? ` · ${user.department}` : ""}</small>
          </div>

          <button title="Sign out" className="icon-button" onClick={signOut} aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>

      </aside>

      {open && (
        <button className="mobile-backdrop" onClick={() => setOpen(false)} />
      )}

      <main className="main-area">

        <header className="topbar">

          <button className="mobile-menu icon-button" onClick={() => setOpen(true)}>
            <Menu size={22} />
          </button>

          <div className="topbar-left">
            <div className="topbar-breadcrumb">
              <small className="topbar-category">People operations / Workspace</small>
              <b className="topbar-title">Leave management</b>
            </div>
          </div>

          <div className="topbar-right">
            <span className={`role-pill ${user.role}`}>{user.role}</span>
            <Link to="/profile" className="avatar avatar-light" title="Profile" aria-label="Open profile" style={{ textDecoration: "none" }}>
              {user.name.charAt(0).toUpperCase()}
            </Link>
            <button
  className="theme-toggle"
  onClick={toggleTheme}
  title="Change theme"
>
  {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
</button>
          </div>

        </header>

        <div className="page-wrap">
          <Outlet />
        </div>
        

      </main>
    </div>
  );
}
