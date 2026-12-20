import { Link } from "react-router";

import {
  ArrowRight,
  Clock,
  CloudFog,
  MapPin,
  Route,
} from "lucide-react";

const riskPoints = [
  {
    name: "Low",
    count: 2,
    color: "bg-green-500",
  },
  {
    name: "Medium",
    count: 2,
    color: "bg-amber-500",
  },
  {
    name: "Unknown",
    count: 1,
    color: "bg-slate-400",
  },
];

export default function ProductPreview({ plannerPath }) {
  return (
    <section className="border-y border-line bg-surface/40 py-16 sm:py-24">

      <div className="ui-container grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">

        {/* Preview content */}
        <div>

          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Your route.
            <span className="block text-brand">
              A clearer perspective.
            </span>
          </h2>

          <p className="mt-5 max-w-lg leading-relaxed text-muted">
            Review estimated travel information,
            weather-based fog indicators, and individual
            sampled locations directly from the FogLens
            route planner.
          </p>

          <ul className="mt-7 space-y-4 text-sm text-ink">

            <li className="flex items-center gap-3">
              <Route size={19} className="shrink-0 text-brand" />
              Interactive route geometry
            </li>

            <li className="flex items-center gap-3">
              <CloudFog size={19} className="shrink-0 text-brand" />
              Color-coded fog-risk observations
            </li>

            <li className="flex items-center gap-3">
              <MapPin size={19} className="shrink-0 text-brand" />
              Nearby stopping-location discovery
            </li>

          </ul>

          <Link
            to={plannerPath}
            className="ui-button ui-button-primary mt-8"
          >
            Open route planner
            <ArrowRight size={18} />
          </Link>

        </div>

        {/* Illustrative dashboard preview */}
        <div className="overflow-hidden rounded-2xl border border-line bg-canvas shadow-2xl">

          {/* Preview header */}
          <div className="flex items-center justify-between gap-3 border-b border-line p-5">

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand/10 p-3">
                <CloudFog size={23} className="text-brand" />
              </div>

              <div>
                <h3 className="font-semibold">
                  Route overview
                </h3>
                <p className="text-xs text-muted">
                  Illustrative example
                </p>
              </div>
            </div>

            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400">
              MEDIUM RISK
            </span>

          </div>

          <div className="space-y-5 p-5 sm:p-6">

            {/* Example journey */}
            <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">

              <div className="flex items-center gap-3">

                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
                  <MapPin size={20} className="text-green-400" />
                </span>

                <div>
                  <p className="text-xs text-muted">
                    Starting point
                  </p>
                  <p className="font-semibold">
                    Lucknow
                  </p>
                </div>

              </div>

              <div
                aria-hidden="true"
                className="ml-5 h-8 border-l-2 border-dashed border-line"
              />

              <div className="flex items-center gap-3">

                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10">
                  <MapPin size={20} className="text-red-400" />
                </span>

                <div>
                  <p className="text-xs text-muted">
                    Destination
                  </p>
                  <p className="font-semibold">
                    Kanpur
                  </p>
                </div>

              </div>

            </div>

            {/* Sample statistics */}
            <div className="grid grid-cols-2 gap-3">

              <div className="rounded-xl border border-line bg-surface p-4">

                <p className="flex items-center gap-2 text-xs text-muted">
                  <Route size={16} className="text-brand" />
                  Distance
                </p>

                <p className="mt-2 text-xl font-bold sm:text-2xl">
                  92 km
                </p>

              </div>

              <div className="rounded-xl border border-line bg-surface p-4">

                <p className="flex items-center gap-2 text-xs text-muted">
                  <Clock size={16} className="text-brand" />
                  Est. duration
                </p>

                <p className="mt-2 text-xl font-bold sm:text-2xl">
                  1h 45m
                </p>

              </div>

            </div>

            {/* Risk distribution */}
            <div className="rounded-xl border border-line bg-surface p-4">

              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">
                  Risk distribution
                </h4>

                <p className="text-xs text-muted">
                  5 points
                </p>
              </div>

              <div
                className="mt-4 flex h-2.5 overflow-hidden rounded-full"
                aria-label="Example: two low, two medium and one unknown risk observations"
              >
                {riskPoints.map((point) => (
                  <div
                    key={point.name}
                    className={point.color}
                    style={{
                      width: `${(point.count / 5) * 100}%`,
                    }}
                  />
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">

                {riskPoints.map((point) => (
                  <span
                    key={point.name}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${point.color}`}
                    />
                    {point.count} {point.name}
                  </span>
                ))}

              </div>

            </div>

            <p className="text-xs leading-relaxed text-muted">
              Sample data for illustration only. Actual
              route and weather observations are fetched
              when you analyze a journey.
            </p>

          </div>

        </div>

      </div>
    </section>
  );
}