import { useEffect, useState } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import "./public.css";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/villas", label: "Villas" },
  { to: "/resources", label: "Resources" },
  { to: "/reports", label: "Stay guide" },
  { to: "/about", label: "About us" },
  { to: "/account/login", label: "My account" },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // close the side menu whenever the page changes
  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(t);
  }, [location.pathname]);

  const renderLinks = () =>
    links.map((l) => (
      <NavLink
        key={l.to}
        to={l.to}
        end={l.end}
        className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
      >
        {l.label}
      </NavLink>
    ));

  return (
    <div className="site">
      <header className="topbar">
        <Link to="/" className="brand">
          {/* Replace the text with <img src="/logo.png" alt="Logo" /> when you have the logo */}
          <span className="brand-text">Villas Marrakech</span>
        </Link>

        {/* Laptop: top navigation */}
        <nav className="nav-desktop">{renderLinks()}</nav>

        {/* Phone: burger button */}
        <button
          className="burger"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <span /><span /><span />
        </button>
      </header>

      {/* Phone: side bar */}
      <div
        className={"overlay" + (open ? " show" : "")}
        onClick={() => setOpen(false)}
      />
      <aside className={"sidebar" + (open ? " open" : "")}>
        <div className="sidebar-head">
          <span className="brand-text">Villas Marrakech</span>
          <button
            className="close"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>
        <nav className="nav-mobile">{renderLinks()}</nav>
      </aside>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Villas Marrakech. All rights reserved.</span>
        <Link to="/admin/login" className="footer-staff-link">Owner sign in</Link>
      </footer>
    </div>
  );
}

