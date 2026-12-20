import { useCallback, useState } from "react";
import { useNavigate } from "react-router";

import {
  CloudFog,
  LogOut,
  TriangleAlert,
  Navigation,
  LoaderCircle,
  ShieldCheck,
  MapPin,
  Route,
} from "lucide-react";

import RouteForm from "../components/dashboard/RouteForm";
import RouteMap from "../components/dashboard/RouteMap";
import RouteSummary from "../components/dashboard/RouteSummary";
import ShelterList from "../components/dashboard/ShelterList";

import {
  analyzeRoute,
  getNearbyShelters,
} from "../services/navigationService";

import { logoutUser } from "../services/authService";

import {
  emptyLocation,
  coordinatesOf,
  routeLatLngs,
} from "../utils/dashboard";

function getCurrentUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem("user") || "{}"
    ) || {};
  } catch {
    return {};
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [source, setSource] = useState(emptyLocation);
  const [destination, setDestination] = useState(emptyLocation);
  const [selection, setSelection] = useState(null);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [shelters, setShelters] = useState([]);
  const [shelterLoading, setShelterLoading] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(0);
  const [shelterSearched, setShelterSearched] = useState(false);
  const [disclaimer, setDisclaimer] = useState("");

  const [error, setError] = useState("");
  const [shelterError, setShelterError] = useState("");

  const busy =
    loading ||
    locating ||
    shelterLoading ||
    loggingOut;

  const points = Array.isArray(result?.sampledLocations)
    ? result.sampledLocations
    : [];

  function handleApiError(err, setMessage) {
    if (err.response?.status === 401) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      navigate("/login", { replace: true });
      return;
    }

    const message =
      err.response?.data?.message ||
      err.message;

    setMessage(
      typeof message === "string"
        ? message
        : "Something went wrong. Please try again."
    );
  }

  const clearShelters = useCallback(() => {
    setShelters([]);
    setShelterSearched(false);
    setDisclaimer("");
    setShelterError("");
  }, []);

  function resetAnalysis() {
    setResult(null);
    setSelectedPoint(0);
    setError("");
    clearShelters();
  }

  function handleLocationChange(type, location) {
    if (busy) return;

    if (type === "source") {
      setSource(location);
    } else {
      setDestination(location);
    }

    setSelection(null);
    resetAnalysis();
  }

  function handleSwap() {
    if (busy) return;

    setSource(destination);
    setDestination(source);
    setSelection(null);

    resetAnalysis();
  }

  function handleMapPick(location) {
    if (busy || !selection) return;

    resetAnalysis();

    if (selection === "source") {
      setSource({
        ...location,
        name: "Source selected on map",
      });

      setSelection("destination");
    } else {
      setDestination({
        ...location,
        name: "Destination selected on map",
      });

      setSelection(null);
    }
  }

  function handleLoadExample() {
    if (busy) return;

    resetAnalysis();

    setSource({
      name: "Lucknow, Uttar Pradesh, India",
      latitude: "26.8467",
      longitude: "80.9462",
    });

    setDestination({
      name: "Kanpur, Uttar Pradesh, India",
      latitude: "26.4499",
      longitude: "80.3319",
    });

    setSelection(null);
  }

  function handleUseLocation() {
    if (busy) return;

    if (!navigator.geolocation) {
      setError(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setLocating(true);
    setError("");
    setSelection(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resetAnalysis();

        setSource({
          name: "My current location",
          latitude:
            position.coords.latitude.toFixed(6),
          longitude:
            position.coords.longitude.toFixed(6),
        });

        setSelection(null);
        setLocating(false);
      },

      (err) => {
        const messages = {
          1: "Location permission denied. Please check browser permissions.",
          2: "Your current location is unavailable.",
          3: "Location request timed out. Please try again.",
        };

        setError(
          messages[err.code] ||
          "Unable to access your current location."
        );

        setLocating(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  async function handleAnalyzeRoute(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    const validSource = coordinatesOf(source);
    const validDestination = coordinatesOf(destination);

    if (!validSource || !validDestination) {
      setError(
        "Please select a valid source and destination."
      );
      return;
    }

    if (
      validSource.latitude === validDestination.latitude &&
      validSource.longitude === validDestination.longitude
    ) {
      setError(
        "Source and destination must be different."
      );
      return;
    }

    resetAnalysis();
    setSelection(null);
    setLoading(true);

    try {
      const data = await analyzeRoute(
        validSource,
        validDestination
      );

      if (routeLatLngs(data).length < 2) {
        throw new Error(
          "The backend returned invalid route geometry."
        );
      }

      setResult(data);

      const sampledPoints = Array.isArray(
        data.sampledLocations
      )
        ? data.sampledLocations
        : [];

      const highRiskIndex = sampledPoints.findIndex(
        (point) => point.riskLevel === "HIGH"
      );

      setSelectedPoint(
        highRiskIndex >= 0 ? highRiskIndex : 0
      );
    } catch (err) {
      handleApiError(err, setError);
    } finally {
      setLoading(false);
    }
  }

  const handlePointChange = useCallback(
    (index) => {
      setSelectedPoint(index);
      clearShelters();
    },
    [clearShelters]
  );

  async function handleFindShelters() {
    if (busy) return;

    const point =
      result?.sampledLocations?.[selectedPoint];

    const location = coordinatesOf(point);

    if (!location) {
      setShelterError(
        "Please select a valid sampled location."
      );
      return;
    }

    clearShelters();
    setShelterLoading(true);

    try {
      const response = await getNearbyShelters(
        location.latitude,
        location.longitude
      );

      setShelters(
        Array.isArray(response.data)
          ? response.data
          : []
      );

      setDisclaimer(response.disclaimer || "");
      setShelterSearched(true);
    } catch (err) {
      handleApiError(err, setShelterError);
    } finally {
      setShelterLoading(false);
    }
  }

  async function handleLogout() {
    if (busy) return;

    setLoggingOut(true);

    try {
      await logoutUser();
    } catch {
      console.warn(
        "Server-side logout could not be confirmed."
      );
    } finally {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      setLoggingOut(false);

      navigate("/login", { replace: true });
    }
  }

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="ui-container py-6 lg:py-9">

        {/* Dashboard header */}
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-brand">
              <CloudFog size={18} />
              Fog-aware navigation
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome, {user.name || "Driver"}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Plan your journey and explore visibility
              conditions along your route.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={busy}
            className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-muted transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
          >
            {loggingOut ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <LogOut size={17} />
            )}

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </header>

        {/* Error feedback */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <TriangleAlert
              size={19}
              className="shrink-0"
            />

            <p className="flex-1">{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="text-xs hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Planner and map */}
        <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[370px_minmax(0,1fr)]">
          <aside className="min-w-0 space-y-4">
            <RouteForm
              source={source}
              destination={destination}
              selection={selection}
              setSelection={setSelection}
              onChange={handleLocationChange}
              onSubmit={handleAnalyzeRoute}
              onSwap={handleSwap}
              onLoadExample={handleLoadExample}
              onUseLocation={handleUseLocation}
              loading={loading}
              locating={locating}
              disabled={busy}
            />

            <div className="flex items-start gap-3 rounded-xl border border-line bg-surface/60 p-4">
              <ShieldCheck
                size={20}
                className="shrink-0 text-brand"
              />

              <p className="text-xs leading-relaxed text-muted">
                Weather observations may change.
                Always follow local traffic guidance
                and actual road conditions.
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            <RouteMap
              source={source}
              destination={destination}
              result={result}
              selection={selection}
              onPick={handleMapPick}
              disabled={busy}
              shelters={shelters}
              selectedPoint={selectedPoint}
              onPointSelect={handlePointChange}
            />
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <section
            role="status"
            className="mt-6 rounded-2xl border border-brand/20 bg-surface p-6"
          >
            <div className="flex items-center gap-3">
              <LoaderCircle
                size={25}
                className="animate-spin text-brand"
              />

              <div>
                <h2 className="font-semibold">
                  Analyzing your journey
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Retrieving route and sampled weather information...
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-xl bg-surface-raised"
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {!result && !loading && (
          <section className="mt-6 rounded-2xl border border-dashed border-line bg-surface/30 p-8 text-center">
            <div className="mx-auto mb-4 inline-flex rounded-2xl bg-brand/10 p-4 text-brand">
              <Route size={30} />
            </div>

            <h2 className="text-xl font-bold">
              Ready to explore your route?
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">
              Choose your source and destination to
              explore route distance, estimated duration,
              visibility and fog-risk indicators.
            </p>

            <button
              type="button"
              onClick={handleLoadExample}
              disabled={busy}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline disabled:opacity-50"
            >
              <Navigation size={16} />
              Load example journey
            </button>
          </section>
        )}

        {/* Journey insights */}
        {result && (
          <section className="mt-8 space-y-5">
            <div>
              <h2 className="text-2xl font-bold">
                Journey insights
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                <MapPin size={15} className="text-green-400" />

                {source.name || "Source"}

                <span>→</span>

                <MapPin size={15} className="text-red-400" />

                {destination.name || "Destination"}
              </div>
            </div>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
              <div className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6">
                <RouteSummary result={result} />
              </div>

              <aside className="min-w-0 space-y-4">
                {shelterError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
                  >
                    {shelterError}
                  </p>
                )}

                <ShelterList
                  points={points}
                  selectedPoint={selectedPoint}
                  onPointChange={handlePointChange}
                  shelters={shelters}
                  onSearch={handleFindShelters}
                  loading={shelterLoading}
                  searched={shelterSearched}
                  disabled={busy}
                  disclaimer={disclaimer}
                />
              </aside>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}