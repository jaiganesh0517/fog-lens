import { ArrowRight, CloudFog, ShieldCheck } from "lucide-react";
import { Link } from "react-router";

export default function CallToAction({ plannerPath }) {
  const isAuthenticated = Boolean(
    sessionStorage.getItem("token")
  );

  const targetPath =
    plannerPath || (isAuthenticated ? "/dashboard" : "/register");

  return (
    <section className="py-20 lg:py-28">
      <div className="ui-container">
        <div className="relative isolate overflow-hidden rounded-3xl border border-brand/20 bg-surface px-6 py-16 text-center sm:px-12 lg:py-24">

          {/* Background glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-brand/15 blur-[120px]"
          />

          {/* Brand icon */}
          <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10">
            <CloudFog size={34} className="text-brand" />
          </div>

          {/* Heading */}
          <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            Don't let fog cloud
            <span className="block text-brand">
              your next journey.
            </span>
          </h2>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Plan ahead, understand visibility conditions,
            and make more informed travel decisions
            with FogLens.
          </p>

          {/* Action buttons */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to={targetPath}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-brand-hover sm:w-auto"
            >
              {isAuthenticated
                ? "Open route planner"
                : "Start planning your journey"}

              <ArrowRight size={19} />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-xl border border-line px-7 py-3.5 font-semibold text-ink transition hover:bg-surface-raised sm:w-auto"
            >
              Learn how it works
            </a>
          </div>

          {/* Advisory */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
            <ShieldCheck size={16} className="shrink-0 text-brand" />

            <span>
              Weather-based travel advisory. Not a guarantee of road safety.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}