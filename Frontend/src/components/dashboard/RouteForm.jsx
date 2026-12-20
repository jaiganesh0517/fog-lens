import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  LoaderCircle,
  LocateFixed,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-line bg-canvas px-3 py-3 text-ink outline-none focus:border-brand disabled:opacity-50";

function PlaceSearch({
  label,
  value,
  onSelect,
  disabled,
  color,
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");

        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(
            query
          )}&limit=5&lang=en`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data = await response.json();
        setSuggestions(data.features || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to search places. Try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const selectPlace = (place) => {
    const [longitude, latitude] = place.geometry.coordinates;
    const properties = place.properties;

    const name = [
      properties.name,
      properties.city,
      properties.state,
      properties.country,
    ]
      .filter(Boolean)
      .filter((item, index, arr) => arr.indexOf(item) === index)
      .join(", ");

    setQuery(name);
    setSuggestions([]);
    onSelect({
      latitude: String(latitude),
      longitude: String(longitude),
    });
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs text-muted">{label}</label>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${label.toLowerCase()}...`}
        disabled={disabled}
        autoComplete="off"
        className={inputClass}
      />

      {searching && (
        <p className="text-xs text-muted">Searching places...</p>
      )}

      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      {suggestions.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-line bg-canvas">
          {suggestions.map((place, index) => {
            const properties = place.properties;

            const name = [
              properties.name,
              properties.city,
              properties.state,
              properties.country,
            ]
              .filter(Boolean)
              .filter(
                (item, i, arr) => arr.indexOf(item) === i
              )
              .join(", ");

            return (
              <button
                key={`${name}-${index}`}
                type="button"
                onClick={() => selectPlace(place)}
                className={`block w-full border-b border-line px-3 py-3 text-left text-sm last:border-b-0 hover:bg-white/5 ${color}`}
              >
                <MapPin
                  size={14}
                  className="mr-2 inline"
                />
                {name || "Unnamed place"}
              </button>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted">
        Select a place from the suggestions.
      </p>
    </div>
  );
}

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
  const handlePlaceSelect = (type, coordinates) => {
    onChange(type, "latitude", coordinates.latitude);
    onChange(type, "longitude", coordinates.longitude);
  };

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
          Search places by name or select locations on the map.
        </p>
      </div>

      {/* Source */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin size={20} className="text-green-400" />
          <h3 className="font-semibold">Source</h3>
        </div>

        <PlaceSearch
          label="Source location"
          onSelect={(coordinates) =>
            handlePlaceSelect("source", coordinates)
          }
          disabled={disabled}
          color="text-green-400"
        />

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

        <PlaceSearch
          label="Destination location"
          onSelect={(coordinates) =>
            handlePlaceSelect("destination", coordinates)
          }
          disabled={disabled}
          color="text-red-400"
        />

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
        disabled={
          disabled ||
          !source.latitude ||
          !source.longitude ||
          !destination.latitude ||
          !destination.longitude
        }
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