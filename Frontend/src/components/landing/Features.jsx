import {
  CloudFog,
  Route,
  MapPin,
} from "lucide-react";

const features = [
  {
    icon: <CloudFog size={27} />,
    title: "Fog risk assessment",
    description:
      "Explore weather-based visibility and fog-risk observations at sampled locations along your journey.",
  },
  {
    icon: <Route size={27} />,
    title: "Interactive route analysis",
    description:
      "Choose your source and destination, visualize your route, and review estimated distance and travel duration.",
  },
  {
    icon: <MapPin size={27} />,
    title: "Nearby stopping locations",
    description:
      "Discover potential facilities near sampled route locations to help inform your travel decisions.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <div className="ui-container">

        {/* Section heading */}
        <div className="mx-auto max-w-2xl text-center">

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Know what lies ahead.
          </h2>

          <p className="mt-4 leading-relaxed text-muted">
            Understand your route, evaluate reported fog
            conditions, and explore nearby stopping locations
            in one workspace.
          </p>

        </div>

        {/* Feature cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-3">

          {features.map((feature) => (
            <article
              key={feature.title}
              className="ui-card group h-full transition-colors hover:border-brand/40"
            >

              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-brand/15 bg-brand/10 text-brand">
                {feature.icon}
              </div>

              <h3 className="mt-6 text-xl font-semibold text-ink">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                {feature.description}
              </p>

            </article>
          ))}

        </div>

      </div>
    </section>
  );
}