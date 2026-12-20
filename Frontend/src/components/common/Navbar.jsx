import { useState } from "react";
import { Link, NavLink } from "react-router";
import {
  CloudFog,
  Menu,
  X,
  ArrowRight,
  Home,
  Map,
  LogIn,
} from "lucide-react";

function getInitials(name) {
  if (typeof name !== "string" || !name.trim()) {
    return "U";
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default function Navbar({
  isAuthenticated,
  user,
  isDashboard,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const name = user?.name || "Driver";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/95 backdrop-blur-xl">

      <div className="ui-container flex min-h-[76px] flex-wrap items-center justify-between gap-3 py-3">

        {/* Brand logo */}
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="FogLens home"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand/20 bg-brand/10">
            <CloudFog
              size={27}
              strokeWidth={1.8}
              className="text-brand"
            />
          </div>

          <span className="text-2xl font-bold tracking-tight text-ink">
            Fog<span className="text-brand">Lens</span>
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink md:hidden"
        >
          {menuOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>

        {/* Navigation */}
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`${
            menuOpen ? "flex" : "hidden"
          } w-full flex-col gap-2 border-t border-line pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-3 md:border-none md:pt-0`}
        >

          {/* Home */}
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className="ui-nav-link"
          >
            <Home size={17} />
            Home
          </NavLink>

          {isAuthenticated ? (
            <>

              {/* Authenticated navigation */}
              {isDashboard ? (
                <NavLink
                  to="/dashboard"
                  end
                  onClick={closeMenu}
                  className="ui-nav-link"
                >
                  <Map size={17} />
                  Route planner
                </NavLink>
              ) : (
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="ui-button ui-button-primary"
                >
                  Open planner
                  <ArrowRight size={17} />
                </Link>
              )}

              {/* User identity */}
              <div className="flex items-center gap-3 border-t border-line pt-3 md:ml-2 md:border-l md:border-t-0 md:pl-4 md:pt-0">

                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-sm font-bold text-brand"
                  aria-hidden="true"
                >
                  {getInitials(name)}
                </div>

                <div className="min-w-0">
                  <p className="max-w-[140px] truncate text-sm font-semibold text-ink">
                    {name}
                  </p>
                  <p className="text-xs text-muted">
                    Signed in
                  </p>
                </div>

              </div>
            </>
          ) : (
            <>

              {/* Login */}
              <NavLink
                to="/login"
                onClick={closeMenu}
                className="ui-nav-link"
              >
                <LogIn size={17} />
                Login
              </NavLink>

              {/* Register */}
              <Link
                to="/register"
                onClick={closeMenu}
                className="ui-button ui-button-primary"
              >
                Get started
                <ArrowRight size={17} />
              </Link>

            </>
          )}

        </nav>
      </div>
    </header>
  );
}