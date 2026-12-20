
import { Link } from "react-router";

import {
  ArrowRight,
  CloudFog,
  MapPin,
  Route,
} from "lucide-react";

export default function Hero({ plannerPath }) {
  return (
    <section className="relative overflow-hidden border-b border-line">

      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-brand/5 blur-[120px]"
      />

      <div className="ui-container relative grid items-center gap-12 py-16 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-24">

        {/* Hero content */}
        <div className="max-w-2xl">

          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-7xl">
            See beyond
            <span className="block text-brand">
              the fog.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Understand fog conditions along your route,
            assess weather-based risks, and discover
            potential stopping locations before starting
            your journey.
          </p>

          {/* Functional call-to-action buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={plannerPath}
              className="ui-button ui-button-primary"
            >
              Plan your journey
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="ui-button ui-button-secondary"
            >
              How it works
            </a>
          </div>

          {/* Core capabilities */}
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm text-muted">

            <span className="flex items-center gap-2">
              <CloudFog size={18} className="text-brand" />
              Fog assessment
            </span>

            <span className="flex items-center gap-2">
              <Route size={18} className="text-brand" />
              Route analysis
            </span>

            <span className="flex items-center gap-2">
              <MapPin size={18} className="text-brand" />
              Nearby stops
            </span>

          </div>
        </div>

        {/* Hero photograph */}
        <div className="relative">

          <div className="absolute -inset-3 rounded-[32px] bg-brand/5 blur-xl" />

          <div className="relative isolate overflow-hidden rounded-[24px] border border-line bg-surface shadow-2xl">

            <img
              src="/images/fog-road.jpg"
              alt="An open road disappearing into morning fog"
              fetchPriority="high"
              className="h-[380px] w-full object-cover sm:h-[480px] lg:h-[540px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-canvas via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">

              <div className="mb-3 inline-flex rounded-xl border border-white/15 bg-canvas/80 p-3 backdrop-blur">
                <CloudFog
                  size={26}
                  className="text-brand"
                />
              </div>

              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                Visibility changes.
                Awareness matters.
              </h2>

              <p className="mt-2 max-w-sm text-sm text-white/75">
                Explore weather observations along your
                planned route with FogLens.
              </p>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}