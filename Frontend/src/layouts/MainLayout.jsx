import { CloudFog } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router";

export default function MainLayout() {
  useLocation();

  const isAuthenticated = Boolean(
    sessionStorage.getItem("token")
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="border-b border-line">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3"
            aria-label="FogLens home"
          >
            <div className="rounded-xl bg-brand/10 p-2.5">
              <CloudFog size={28} className="text-brand" />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Fog<span className="text-brand">Lens</span>
            </span>
          </Link>

          {/* Navigation buttons */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-brand px-4 py-2 font-semibold text-slate-950"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-brand px-4 py-2 font-semibold text-slate-950"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

        </nav>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-line px-6 py-6 text-center text-sm text-muted">
        &copy; {new Date().getFullYear()} FogLens.
        All rights reserved.
      </footer>
    </div>
  );
}