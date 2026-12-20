import {
  MapPin,
  CloudFog,
  Navigation,
} from "lucide-react";

const steps = [
  {
    icon: <MapPin size={28} />,
    title: "Choose your locations",
    description:
      "Search for your starting point and destination, or select them directly on the interactive map.",
  },
  {
    icon: <CloudFog size={28} />,
    title: "Analyze your route",
    description:
      "FogLens assesses weather observations at sampled locations along your selected route.",
  },
  {
    icon: <Navigation size={28} />,
    title: "Review your journey",
    description:
      "Explore the reported fog risks, travel estimates and potential nearby stopping facilities.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 py-16 sm:py-24"
    >

      <div className="ui-container">

        <div className="mx-auto max-w-2xl text-center">

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Plan your journey in three steps.
          </h2>

          <p className="mt-4 leading-relaxed text-muted">
            From location selection to route insights,
            everything is available in a single navigation
            dashboard.
          </p>

        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">

          {steps.map((step, index) => (
            <article
              key={step.title}
              className="relative rounded-2xl border border-line bg-surface p-6 sm:p-8"
            >

              <div className="flex items-center justify-between">

                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand">
                  {step.icon}
                </div>

                <span className="text-sm font-semibold text-brand">
                  Step {index + 1}
                </span>

              </div>

              <h3 className="mt-6 text-xl font-semibold">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                {step.description}
              </p>

            </article>
          ))}

        </div>

      </div>
    </section>
  );
}