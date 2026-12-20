import {
  MapPin,
  Search,
  LoaderCircle,
  Building2,
} from "lucide-react";

export default function ShelterList({
  points,
  selectedPoint,
  onPointChange,
  shelters,
  onSearch,
  loading,
  searched,
  disabled,
  disclaimer,
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-line p-5">
      <div className="flex items-center gap-2">
        <MapPin size={22} className="text-brand" />

        <h2 className="text-xl font-bold">
          Nearby stopping locations
        </h2>
      </div>

      <p className="text-sm text-muted">
        Find potential stopping facilities near a sampled
        location along your route.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={selectedPoint}
          onChange={(e) =>
            onPointChange(Number(e.target.value))
          }
          disabled={disabled || points.length === 0}
          aria-label="Select route sample point"
          className="flex-1 rounded-lg border border-line bg-canvas p-3 text-ink"
        >
          {points.length === 0 && (
            <option value={0}>
              Analyze a route first
            </option>
          )}

          {points.map((point, index) => (
            <option key={index} value={index}>
              Point {point.pointNumber ?? index + 1}
              {" — "}
              {point.riskLevel || "UNKNOWN"}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onSearch}
          disabled={disabled || points.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 font-semibold text-slate-950 disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Search size={18} />
          )}

          {loading ? "Searching..." : "Find nearby"}
        </button>
      </div>

      {searched && shelters.length === 0 && (
        <p className="rounded-lg border border-line p-4 text-sm text-muted">
          No stopping locations were returned for this
          point.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {shelters.map((shelter, index) => (
          <article
            key={shelter.id ?? index}
            className="rounded-xl border border-line p-4"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-brand/10 p-3">
                <Building2
                  size={22}
                  className="text-brand"
                />
              </div>

              <div className="min-w-0">
                <h3 className="font-semibold">
                  {shelter.name ||
                    shelter.type ||
                    `Stopping location ${index + 1}`}
                </h3>

                {shelter.type && (
                  <p className="mt-1 text-sm capitalize text-muted">
                    {String(shelter.type).replaceAll("_", " ")}
                  </p>
                )}

                {typeof shelter.address === "string" && (
                  <p className="mt-2 text-sm text-muted">
                    {shelter.address}
                  </p>
                )}

                {shelter.distanceKm != null && (
                  <p className="mt-2 text-sm text-brand">
                    {shelter.distanceKm} km away
                  </p>
                )}

                {shelter.latitude != null &&
                  shelter.longitude != null && (
                    <p className="mt-2 text-xs text-muted">
                      {shelter.latitude}, {shelter.longitude}
                    </p>
                  )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {searched && (
        <p className="text-xs leading-relaxed text-muted">
          {disclaimer ||
            "Availability and road access are not confirmed."}
        </p>
      )}
    </section>
  );
}