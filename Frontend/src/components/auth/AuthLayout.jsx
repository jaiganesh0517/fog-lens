import {
  CloudFog,
  Route,
  MapPin,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router";

const features = [
  {
    icon: <Route size={20} />,
    title: "Intelligent route analysis",
  },
  {
    icon: <CloudFog size={20} />,
    title: "Weather-based fog risk assessment",
  },
  {
    icon: <MapPin size={20} />,
    title: "Nearby stopping locations",
  },
];

export default function AuthLayout({
  title,
  description,
  visualTitle,
  visualDescription,
  icon,
  children,
}) {
  const imagePath =
    `${import.meta.env.BASE_URL}images/fog-road.jpg`;

  return (
    <main className="bg-canvas text-ink">
      <div className="ui-container flex min-h-[80vh] items-center justify-center py-10 lg:py-16">

        <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl lg:grid-cols-2">

          {/* Authentication form */}
          <section className="flex flex-col justify-center px-6 py-9 sm:px-10 lg:px-12 lg:py-12">

            <Link
              to="/"
              className="mb-8 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted transition hover:text-brand"
            >
              <ArrowLeft size={15} />
              Back to home
            </Link>

            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand">
              {icon}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              {description}
            </p>

            <div className="mt-8">
              {children}
            </div>

          </section>

          {/* Visual section */}
          <aside
            className="relative hidden min-h-[650px] overflow-hidden bg-surface-raised lg:flex lg:flex-col lg:justify-end"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(8,15,28,0.10) 0%, rgba(8,15,28,0.65) 45%, rgba(8,15,28,0.98) 100%), url("${imagePath}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >

            <div className="absolute left-10 top-10 flex items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-black/20 p-3 backdrop-blur-md">
                <CloudFog
                  size={27}
                  className="text-brand"
                />
              </div>

              <span className="text-2xl font-bold text-white">
                Fog<span className="text-brand">Lens</span>
              </span>
            </div>

            <div className="relative z-10 p-10 xl:p-12">

              <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
                {visualTitle}
              </h2>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
                {visualDescription}
              </p>

              <div className="mt-8 space-y-4">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-brand backdrop-blur-sm">
                      {feature.icon}
                    </div>

                    <p className="text-sm font-medium text-slate-200">
                      {feature.title}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-10 border-t border-white/10 pt-5 text-xs leading-relaxed text-slate-400">
                Weather-aware travel information to
                support informed journey planning.
              </p>

            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}