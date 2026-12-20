import {
  MapPin,
  Search,
  LoaderCircle,
  Navigation,
  ShieldAlert,
} from "lucide-react";

import {
  getRiskClass,
} from "../../utils/navigation";

export default function ShelterList({
  points = [],
  selectedPoint,
  onPointChange,
  shelters = [],
  onSearch,
  loading,
  searched,
  disabled,
  disclaimer,
}) {
  if (points.length === 0) return null;

  const point = points[selectedPoint];

  return (
    <section className="space-y-5 rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
          <MapPin size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-ink">
            Nearby stopping locations
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Explore available places near a sampled
            location on your route.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="shelter-point"
          className="text-xs font-semibold text-muted"
        >
          Select sampled location
        </label>

        <select
          id="shelter-point"
          value={selectedPoint}
          disabled={disabled}
          onChange={(event) =>
            onPointChange(Number(event.target.value))
          }
          className="w-full rounded-xl border border-line bg-canvas px-3 py-3 text-sm text-ink outline-none focus:border-brand disabled:opacity-50"
        >
          {points.map((item, index) => (
            <option key={index} value={index}>
              Point {item.pointNumber ?? index + 1}
              {" — "}
              {item.riskLevel || "UNKNOWN"} risk
            </option>
          ))}
        </select>
      </div>

      {point && (
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-xs ${getRiskClass(point.riskLevel)}`}
        >
          {point.riskLevel || "UNKNOWN"} RISK
        </span>
      )}

      <button
        type="button"
        onClick={onSearch}
        disabled={disabled || !point}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:bg-brand-hover disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
        ) : (
          <Search size={18} />
        )}

        {loading
          ? "Searching nearby..."
          : "Find nearby locations"}
      </button>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl bg-surface-raised"
            />
          ))}
        </div>
      )}

      {!loading && searched && shelters.length === 0 && (
        <div className="rounded-xl border border-dashed border-line p-5 text-center">
          <MapPin
            size={26}
            className="mx-auto mb-3 text-muted"
          />

          <p className="text-sm font-medium">
            No locations found
          </p>

          <p className="mt-2 text-xs text-muted">
            Try selecting another sampled point.
          </p>
        </div>
      )}

      {!loading && shelters.length > 0 && (
        <div className="max-h-[420px] space-y-3 overflow-y-auto">
          {shelters.map((shelter, index) => (
            <article
              key={shelter.id ?? index}
              className="rounded-xl border border-line bg-canvas p-4"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
                  <MapPin size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-sm font-semibold text-ink">
                    {shelter.name ||
                      "Unnamed stopping location"}
                  </h3>

                  <p className="mt-1 text-xs capitalize text-muted">
                    {shelter.type ||
                      shelter.category ||
                      "Stopping location"}
                  </p>

                  {typeof shelter.address === "string" && (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {shelter.address}
                    </p>
                  )}

                  {shelter.distanceKm != null && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-brand">
                      <Navigation size={13} />
                      {shelter.distanceKm} km away
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
        <ShieldAlert
          size={17}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <p className="text-xs leading-relaxed text-muted">
          {typeof disclaimer === "string" && disclaimer
            ? disclaimer
            : "Nearby locations are informational only. Their availability, accessibility and suitability for stopping are not guaranteed."}
        </p>
      </div>
    </section>
  );
}