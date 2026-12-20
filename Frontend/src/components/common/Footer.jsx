import { Link } from "react-router";
import {
  CloudFog,
  ArrowUpRight,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-canvas">

      <div className="ui-container py-10">

        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">

          {/* Brand information */}
          <div className="max-w-sm">

            <Link
              to="/"
              className="inline-flex items-center gap-3"
            >
              <div className="rounded-lg bg-brand/10 p-2">
                <CloudFog
                  size={24}
                  className="text-brand"
                />
              </div>

              <span className="text-xl font-bold">
                Fog<span className="text-brand">Lens</span>
              </span>
            </Link>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              Plan your journeys with weather-based fog
              risk insights, interactive route analysis
              and nearby stopping locations.
            </p>

          </div>

          {/* Navigation links */}
          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Explore
            </h3>

            <div className="flex flex-col gap-3 text-sm text-muted">

              <Link
                to="/"
                className="transition hover:text-brand"
              >
                Home
              </Link>

              <Link
                to="/dashboard"
                className="transition hover:text-brand"
              >
                Route planner
              </Link>

              <a
                href="https://github.com/jaiganesh0517/fog-lens"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-brand"
              >
                GitHub repository
                <ArrowUpRight size={14} />
              </a>

            </div>
          </div>

        </div>

        {/* Footer bottom */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">

          <p>
            &copy; {new Date().getFullYear()} FogLens.
            All rights reserved.
          </p>

          <p>
            Built for AWS Winter Hacks 2026.
          </p>

        </div>

      </div>
    </footer>
  );
}