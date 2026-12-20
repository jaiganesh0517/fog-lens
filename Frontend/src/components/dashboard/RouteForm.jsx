import { useEffect, useId, useState } from "react";

import {
  ArrowDownUp,
  MapPin,
  Navigation,
  LoaderCircle,
  LocateFixed,
  Map,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";

import {
  coordinatesOf,
  emptyLocation,
  locationLabel,
} from "../../utils/dashboard";

function getPlaceName(place) {
  const properties = place.properties || {};

  return [
    properties.name,
    properties.district,
    properties.city,
    properties.state,
    properties.country,
  ]
    .filter(Boolean)
    .filter((item, index, array) =>
      array.indexOf(item) === index
    )
    .join(", ");
}

function PlaceSearch({
  label,
  value,
  onChange,
  disabled,
  markerColor,
}) {
  const inputId = useId();

  const [searchState, setSearchState] = useState({
    query: "",
    suggestions: [],
    error: "",
  });

  const selected = Boolean(coordinatesOf(value));
  const query = value.name?.trim() || "";

  const shouldSearch =
    !selected && query.length >= 2 && !disabled;

  const searching =
    shouldSearch && searchState.query !== query;

  const suggestions =
    shouldSearch && searchState.query === query
      ? searchState.suggestions
      : [];

  const error =
    shouldSearch && searchState.query === query
      ? searchState.error
      : "";

  useEffect(() => {
    if (!shouldSearch) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=en`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Place search failed");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setSearchState({
            query,
            suggestions: Array.isArray(data.features)
              ? data.features
              : [],
            error: "",
          });
        }
      } catch (err) {
        if (
          err.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          setSearchState({
            query,
            suggestions: [],
            error: "Unable to search places. Please try again.",
          });
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, shouldSearch]);

  function selectPlace(place) {
    const coordinates = place.geometry?.coordinates;

    if (!Array.isArray(coordinates)) return;

    const [longitude, latitude] = coordinates;

    const location = {
      name: getPlaceName(place) || "Selected location",
      latitude: String(latitude),
      longitude: String(longitude),
    };

    if (!coordinatesOf(location)) return;

    onChange(location);
  }

  return (
    <div className="relative space-y-2">
      <label
        htmlFor={inputId}
        className="text-xs font-semibold text-muted"
      >
        {label}
      </label>

      <div className="relative">
        <MapPin
          size={19}
          className={`absolute left-3 top-1/2 -translate-y-1/2 ${markerColor}`}
        />

        <input
          id={inputId}
          type="text"
          value={locationLabel(value)}
          onChange={(event) =>
            onChange({
              name: event.target.value,
              latitude: "",
              longitude: "",
            })
          }
          disabled={disabled}
          placeholder={`Search ${label.toLowerCase()}...`}
          autoComplete="off"
          className="w-full rounded-xl border border-line bg-canvas py-3.5 pl-10 pr-10 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-brand disabled:opacity-50"
        />

        {locationLabel(value) && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            disabled={disabled}
            onClick={() => onChange(emptyLocation())}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {selected && (
        <p className="flex items-center gap-1.5 text-xs text-green-400">
          <CheckCircle2 size={13} />
          Location selected
        </p>
      )}

      {searching && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <LoaderCircle
            size={14}
            className="animate-spin"
          />
          Searching places...
        </p>
      )}

      {error && (
        <p className="text-xs text-red-400">
          {error}
        </p>
      )}

      {shouldSearch &&
        !searching &&
        !error &&
        suggestions.length === 0 && (
          <p className="text-xs text-muted">
            No matching places found.
          </p>
        )}

      {suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-line bg-surface-raised shadow-2xl">
          {suggestions.map((place, index) => {
            const name = getPlaceName(place);

            return (
              <button
                key={`${name}-${index}`}
                type="button"
                disabled={disabled}
                onClick={() => selectPlace(place)}
                className="flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left text-sm text-ink transition last:border-b-0 hover:bg-brand/10"
              >
                <Search
                  size={16}
                  className="mt-0.5 shrink-0 text-brand"
                />

                <span>
                  {name || "Unnamed location"}
                </span>
              </button>
            );
          })}
        </div>
      )}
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
  onSwap,
  onLoadExample,
  onUseLocation,
  loading,
  locating,
  disabled,
}) {
  const canAnalyze =
    Boolean(coordinatesOf(source)) &&
    Boolean(coordinatesOf(destination));

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-line bg-surface p-5"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand/10 p-3 text-brand">
          <Navigation size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-ink">
            Route planner
          </h2>

          <p className="text-xs text-muted">
            Configure your journey
          </p>
        </div>
      </div>

      <div className="space-y-4 border-t border-line pt-5">
        <PlaceSearch
          label="Source location"
          value={source}
          onChange={(location) =>
            onChange("source", location)
          }
          disabled={disabled}
          markerColor="text-green-400"
        />

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-x-0 border-t border-dashed border-line" />

          <button
            type="button"
            onClick={onSwap}
            disabled={disabled}
            aria-label="Swap source and destination"
            title="Swap locations"
            className="relative rounded-xl border border-line bg-canvas p-2.5 text-brand transition hover:border-brand disabled:opacity-50"
          >
            <ArrowDownUp size={18} />
          </button>
        </div>

        <PlaceSearch
          label="Destination location"
          value={destination}
          onChange={(location) =>
            onChange("destination", location)
          }
          disabled={disabled}
          markerColor="text-red-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={disabled}
          aria-pressed={selection === "source"}
          onClick={() =>
            setSelection(
              selection === "source" ? null : "source"
            )
          }
          className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-2.5 text-xs ${
            selection === "source"
              ? "border-green-500 bg-green-500/10 text-green-400"
              : "border-line text-muted hover:text-ink"
          }`}
        >
          <Map size={15} />
          Pick source
        </button>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={selection === "destination"}
          onClick={() =>
            setSelection(
              selection === "destination"
                ? null
                : "destination"
            )
          }
          className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-2.5 text-xs ${
            selection === "destination"
              ? "border-red-500 bg-red-500/10 text-red-400"
              : "border-line text-muted hover:text-ink"
          }`}
        >
          <Map size={15} />
          Pick destination
        </button>
      </div>

      <button
        type="button"
        onClick={onUseLocation}
        disabled={disabled}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-3 text-sm font-medium text-brand transition hover:bg-brand/5 disabled:opacity-50"
      >
        {locating ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <LocateFixed size={17} />
        )}

        {locating
          ? "Finding your location..."
          : "Use my current location"}
      </button>

      <button
        type="submit"
        disabled={disabled || !canAnalyze}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3.5 font-semibold text-slate-950 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
            Analyzing route...
          </>
        ) : (
          <>
            <Navigation size={19} />
            Analyze route
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onLoadExample}
        disabled={disabled}
        className="w-full text-center text-xs text-muted transition hover:text-brand disabled:opacity-50"
      >
        Try example: Lucknow → Kanpur
      </button>
    </form>
  );
}