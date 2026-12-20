import {
  MapPin,
  Navigation,
  LoaderCircle,
  LocateFixed,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-line bg-canvas px-3 py-3 text-ink outline-none focus:border-brand disabled:opacity-50";

export default function RouteForm({
  source,
  destination,
  selection,
  setSelection,
  onChange,
  onSubmit,
  onLoadExample,
  onUseLocation,
  loading,
  locating,
  disabled,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-line bg-canvas p-5"
    >
      <div>
        <h2 className="text-xl font-bold">
          Plan your journey
        </h2>

        <p className="mt-1 text-sm text-muted">
          Enter coordinates or select locations on the map.
        </p>
      </div>

      {/* Source */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin size={20} className="text-green-400" />
          <h3 className="font-semibold">Source</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="source-lat"
              className="mb-1 block text-xs text-muted"
            >
              Latitude
            </label>

            <input
              id="source-lat"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={source.latitude}
              onChange={(e) =>
                onChange("source", "latitude", e.target.value)
              }
              placeholder="26.8467"
              disabled={disabled}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="source-lon"
              className="mb-1 block text-xs text-muted"
            >
              Longitude
            </label>

            <input
              id="source-lon"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={source.longitude}
              onChange={(e) =>
                onChange("source", "longitude", e.target.value)
              }
              placeholder="80.9462"
              disabled={disabled}
              required
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => setSelection("source")}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${
            selection === "source"
              ? "border-green-500 bg-green-500/10 text-green-400"
              : "border-line text-muted"
          } disabled:opacity-50`}
        >
          Select source on map
        </button>

        <button
          type="button"
          onClick={onUseLocation}
          disabled={disabled}
          className="flex items-center gap-2 text-sm text-brand disabled:opacity-50"
        >
          <LocateFixed size={16} />
          {locating ? "Finding location..." : "Use my location"}
        </button>
      </div>

      {/* Destination */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin size={20} className="text-red-400" />
          <h3 className="font-semibold">Destination</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="destination-lat"
              className="mb-1 block text-xs text-muted"
            >
              Latitude
            </label>

            <input
              id="destination-lat"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={destination.latitude}
              onChange={(e) =>
                onChange(
                  "destination",
                  "latitude",
                  e.target.value
                )
              }
              placeholder="26.4499"
              disabled={disabled}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="destination-lon"
              className="mb-1 block text-xs text-muted"
            >
              Longitude
            </label>

            <input
              id="destination-lon"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={destination.longitude}
              onChange={(e) =>
                onChange(
                  "destination",
                  "longitude",
                  e.target.value
                )
              }
              placeholder="80.3319"
              disabled={disabled}
              required
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => setSelection("destination")}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${
            selection === "destination"
              ? "border-red-500 bg-red-500/10 text-red-400"
              : "border-line text-muted"
          } disabled:opacity-50`}
        >
          Select destination on map
        </button>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50"
      >
        {loading ? (
          <>
            <LoaderCircle size={20} className="animate-spin" />
            Analyzing route...
          </>
        ) : (
          <>
            <Navigation size={20} />
            Analyze route
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onLoadExample}
        disabled={disabled}
        className="w-full text-center text-sm text-brand disabled:opacity-50"
      >
        Try example: Lucknow → Kanpur
      </button>
    </form>
  );
}