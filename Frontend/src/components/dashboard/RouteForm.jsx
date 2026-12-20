import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  LoaderCircle,
  LocateFixed,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-line bg-canvas px-3 py-3 text-ink outline-none focus:border-brand disabled:opacity-50";

function getPlaceName(place) {
  const properties = place.properties;

  return [
    ...new Set(
      [
        properties.name,
        properties.city,
        properties.state,
        properties.country,
      ].filter(Boolean)
    ),
  ].join(", ");
}

function hasCoordinates(coordinates) {
  return (
    coordinates?.latitude != null &&
    coordinates?.longitude != null &&
    String(coordinates.latitude).trim() !== "" &&
    String(coordinates.longitude).trim() !== ""
  );
}

function PlaceSearch({
  label,
  coordinates,
  onSelect,
  disabled,
  color,
}) {
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);

  const hasSelection = hasCoordinates(coordinates);

  const matchesSelectedPlace =
    hasSelection &&
    selectedPlace &&
    Number(selectedPlace.latitude) ===
      Number(coordinates.latitude) &&
    Number(selectedPlace.longitude) ===
      Number(coordinates.longitude);

  const displayValue = hasSelection
    ? matchesSelectedPlace
      ? selectedPlace.name
      : "Location selected"
    : query;

  useEffect(() => {
    if (searchTerm.trim().length < 2 || hasSelection) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");

        const response = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(
            searchTerm.trim()
          )}&limit=5&lang=en`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setSuggestions(data.features || []);
        }
      } catch (err) {
        if (
          err.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          setSuggestions([]);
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
  }, [searchTerm, hasSelection]);

  const handleQueryChange = (event) => {
    const nextQuery = event.target.value;

    setQuery(nextQuery);
    setSearchTerm(nextQuery);
    setSelectedPlace(null);
    setSuggestions([]);
    setError("");
    setSearching(false);

    if (hasSelection) {
      onSelect({
        latitude: "",
        longitude: "",
      });
    }
  };

  const selectPlace = (place) => {
    const [longitude, latitude] =
      place.geometry.coordinates;

    const name = getPlaceName(place) || "Selected location";

    const nextCoordinates = {
      latitude: String(latitude),
      longitude: String(longitude),
    };

    setSelectedPlace({
      name,
      ...nextCoordinates,
    });

    setQuery(name);
    setSearchTerm("");
    setSuggestions([]);
    setSearching(false);
    setError("");

    onSelect(nextCoordinates);
  };

  const showSuggestions =
    !hasSelection && searchTerm.trim().length >= 2;

  return (
    <div className="space-y-2">
      <label className="block text-xs text-muted">
        {label}
      </label>

      <input
        type="text"
        value={displayValue}
        onChange={handleQueryChange}
        onFocus={(event) => {
          if (hasSelection) {
            event.target.select();
          }
        }}
        placeholder={`Search ${label.toLowerCase()}...`}
        disabled={disabled}
        autoComplete="off"
        className={inputClass}
      />

      {showSuggestions && searching && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <LoaderCircle
            size={14}
            className="animate-spin"
          />
          Searching places...
        </p>
      )}

      {showSuggestions && error && (
        <p className="text-xs text-red-400">
          {error}
        </p>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <div className="max-h-60 overflow-y-auto rounded-lg border border-line bg-canvas">
          {suggestions.map((place, index) => {
            const name =
              getPlaceName(place) || "Unnamed place";

            return (
              <button
                key={`${name}-${index}`}
                type="button"
                disabled={disabled}
                onClick={() => selectPlace(place)}
                className={`block w-full border-b border-line px-3 py-3 text-left text-sm last:border-b-0 hover:bg-white/5 disabled:opacity-50 ${color}`}
              >
                <MapPin
                  size={14}
                  className="mr-2 inline"
                />

                {name}
              </button>
            );
          })}
        </div>
      )}

      {hasSelection ? (
        <p className={`text-xs ${color}`}>
          Location successfully selected
        </p>
      ) : (
        <p className="text-xs text-muted">
          Select a place from the suggestions or map.
        </p>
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
  onLoadExample,
  onUseLocation,
  loading,
  locating,
  disabled,
}) {
  const isDisabled = disabled || loading;

  const handlePlaceSelect = (type, coordinates) => {
    onChange(type, "latitude", coordinates.latitude);
    onChange(type, "longitude", coordinates.longitude);
  };

  const canSubmit =
    hasCoordinates(source) &&
    hasCoordinates(destination) &&
    !isDisabled &&
    !locating;

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-line bg-canvas p-5"
    >
      {/* Header */}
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
          <MapPin
            size={20}
            className="text-green-400"
          />

          <h3 className="font-semibold">
            Source
          </h3>
        </div>

        <PlaceSearch
          label="Source location"
          coordinates={source}
          onSelect={(coordinates) =>
            handlePlaceSelect("source", coordinates)
          }
          disabled={isDisabled || locating}
          color="text-green-400"
        />

        <button
          type="button"
          disabled={isDisabled || locating}
          onClick={() => setSelection("source")}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${
            selection === "source"
              ? "border-green-500 bg-green-500/10 text-green-400"
              : "border-line text-muted"
          } disabled:opacity-50`}
        >
          {selection === "source"
            ? "Click on the map to select source"
            : "Select source on map"}
        </button>

        <button
          type="button"
          onClick={onUseLocation}
          disabled={isDisabled || locating}
          className="flex items-center gap-2 text-sm text-brand disabled:opacity-50"
        >
          {locating ? (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          ) : (
            <LocateFixed size={16} />
          )}

          {locating
            ? "Finding location..."
            : "Use my location"}
        </button>
      </div>

      {/* Destination */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin
            size={20}
            className="text-red-400"
          />

          <h3 className="font-semibold">
            Destination
          </h3>
        </div>

        <PlaceSearch
          label="Destination location"
          coordinates={destination}
          onSelect={(coordinates) =>
            handlePlaceSelect("destination", coordinates)
          }
          disabled={isDisabled}
          color="text-red-400"
        />

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => setSelection("destination")}
          className={`w-full rounded-lg border px-3 py-2 text-sm ${
            selection === "destination"
              ? "border-red-500 bg-red-500/10 text-red-400"
              : "border-line text-muted"
          } disabled:opacity-50`}
        >
          {selection === "destination"
            ? "Click on the map to select destination"
            : "Select destination on map"}
        </button>
      </div>

      {/* Analyze Route */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50"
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
            <Navigation size={20} />
            Analyze route
          </>
        )}
      </button>

      {/* Example Route */}
      <button
        type="button"
        onClick={onLoadExample}
        disabled={isDisabled || locating}
        className="w-full text-center text-sm text-brand disabled:opacity-50"
      >
        Try example: Lucknow → Kanpur
      </button>
    </form>
  );
}