
import { CloudFog } from "lucide-react";

export default function Home() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
      <CloudFog
        size={64}
        className="mb-8 text-brand"
        aria-hidden="true"
      />

      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
        Fog<span className="text-brand">Lens</span>
      </h1>

      <h2 className="mt-6 text-xl font-medium sm:text-2xl">
        Understand visibility before your journey.
      </h2>

      <p className="mt-4 max-w-xl leading-relaxed text-muted">
        Explore weather conditions, assess visibility risks
        along your route, and discover potential stopping
        locations.
      </p>
    </section>
  );
}
