import { useState } from "react";
import { useNavigate } from "react-router";

import {
  CloudFog,
  LogOut,
  TriangleAlert,
  Navigation,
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
import { parseLocation } from "../utils/navigation";

const EMPTY_LOCATION = {
  latitude: "",
  longitude: "",
};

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

  // Location states
  const [source, setSource] = useState({
    ...EMPTY_LOCATION,
  });

  const [destination, setDestination] = useState({
    ...EMPTY_LOCATION,
  });

  const [selection, setSelection] = useState("source");

  // Route analysis states
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Location and authentication states
  const [locating, setLocating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Shelter states
  const [shelters, setShelters] = useState([]);
  const [shelterLoading, setShelterLoading] =
    useState(false);

  const [selectedPoint, setSelectedPoint] = useState(0);

  const [shelterSearched, setShelterSearched] =
    useState(false);

  const [disclaimer, setDisclaimer] = useState("");

  // Error states
  const [error, setError] = useState("");
  const [shelterError, setShelterError] = useState("");

  const busy =
    loading ||
    locating ||
    shelterLoading ||
    loggingOut;

  // Handle API errors and expired sessions
  const handleApiError = (err, setMessage) => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      navigate("/login", { replace: true });
      return;
    }

    setMessage(
      err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again."
    );
  };

  // Reset old shelter results
  const clearShelters = () => {
    setShelters([]);
    setShelterSearched(false);
    setDisclaimer("");
    setShelterError("");
  };

  // Reset results when the route changes
  const resetAnalysis = () => {
    setResult(null);
    setSelectedPoint(0);
    setError("");
    clearShelters();
  };

  // Handle coordinate inputs
  const handleLocationChange = (type, field, value) => {
    if (busy) return;

    resetAnalysis();

    if (type === "source") {
      setSource((previous) => ({
        ...previous,
        [field]: value,
      }));
    } else {
      setDestination((previous) => ({
        ...previous,
        [field]: value,
      }));
    }
  };

  // Select coordinates from the map
  const handleMapPick = (location) => {
    if (busy || !selection) return;

    resetAnalysis();

    if (selection === "source") {
      setSource(location);
      setSelection("destination");
    } else if (selection === "destination") {
      setDestination(location);
      setSelection(null);
    }
  };

  // Load example route for demonstration
  const handleLoadExample = () => {
    resetAnalysis();

    setSource({
      latitude: "26.8467",
      longitude: "80.9462",
    });

    setDestination({
      latitude: "26.4499",
      longitude: "80.3319",
    });

    setSelection(null);
  };

  // Use browser geolocation
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setLocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resetAnalysis();

        setSource({
          latitude:
            position.coords.latitude.toFixed(6),
          longitude:
            position.coords.longitude.toFixed(6),
        });

        setSelection("destination");
        setLocating(false);
      },

      () => {
        setError(
          "Unable to access your location. Please check your browser permissions or select a point on the map."
        );

        setLocating(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Analyze route using backend API
  const handleAnalyzeRoute = async (event) => {
    event.preventDefault();

    if (busy) return;

    setError("");

    const validSource = parseLocation(source);
    const validDestination = parseLocation(destination);

    if (!validSource || !validDestination) {
      setError(
        "Please provide valid source and destination coordinates."
      );
      return;
    }

    if (
      validSource.latitude ===
        validDestination.latitude &&
      validSource.longitude ===
        validDestination.longitude
    ) {
      setError(
        "Source and destination must be different."
      );
      return;
    }

    setLoading(true);
    setResult(null);
    setSelection(null);
    setSelectedPoint(0);
    clearShelters();

    try {
      const data = await analyzeRoute(
        validSource,
        validDestination
      );

      if (
        !data ||
        !Array.isArray(data.geometry?.coordinates)
      ) {
        throw new Error(
          "The backend returned invalid route geometry."
        );
      }

      setResult(data);
    } catch (err) {
      handleApiError(err, setError);
    } finally {
      setLoading(false);
    }
  };

  // Handle shelter point selection
  const handlePointChange = (index) => {
    setSelectedPoint(index);
    clearShelters();
  };

  // Fetch nearby stopping locations
  const handleFindShelters = async () => {
    if (busy) return;

    const point =
      result?.sampledLocations?.[selectedPoint];

    const location = parseLocation(point);

    if (!location) {
      setShelterError(
        "Please select a valid sampled location."
      );
      return;
    }

    setShelterLoading(true);
    clearShelters();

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
  };

  // Logout session
  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutUser();
    } catch {
      console.warn(
        "Server-side logout could not be confirmed."
      );
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      {/* Dashboard header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm text-brand">
            <CloudFog size={18} />
            Fog-aware navigation
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Welcome, {user.name || "Driver"}
          </h1>

          <p className="mt-2 text-sm text-muted">
            Plan your journey and assess fog conditions
            along your route.
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={busy}
          className="flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
        >
          <LogOut size={18} />

          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </header>

      {/* Error feedback */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
        >
          <TriangleAlert
            size={20}
            className="shrink-0"
          />

          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Route planner and map */}
      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">

        <RouteForm
          source={source}
          destination={destination}
          selection={selection}
          setSelection={setSelection}
          onChange={handleLocationChange}
          onSubmit={handleAnalyzeRoute}
          onLoadExample={handleLoadExample}
          onUseLocation={handleUseLocation}
          loading={loading}
          locating={locating}
          disabled={busy}
        />

        <RouteMap
          source={source}
          destination={destination}
          result={result}
          selection={selection}
          onPick={handleMapPick}
          disabled={busy}
        />

      </div>

      {/* Empty state */}
      {!result && !loading && (
        <section className="mt-6 rounded-2xl border border-dashed border-line px-6 py-12 text-center">

          <Navigation
            size={38}
            className="mx-auto mb-4 text-brand"
          />

          <h2 className="text-xl font-semibold">
            Ready to analyze your route?
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Choose a source and destination to view
            distance, estimated travel duration,
            fog-risk indicators and nearby stopping
            locations.
          </p>

        </section>
      )}

      {/* Loading state */}
      {loading && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-brand/30 bg-brand/5 p-6"
        >
          <p className="font-semibold text-brand">
            Analyzing your journey...
          </p>

          <p className="mt-2 text-sm text-muted">
            Fetching the route and weather conditions
            at sampled locations.
          </p>
        </div>
      )}

      {/* Analysis results */}
      {result && (
        <div className="mt-8 space-y-8">

          <RouteSummary result={result} />

          {shelterError && (
            <p
              role="alert"
              className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400"
            >
              {shelterError}
            </p>
          )}

          <ShelterList
            points={result.sampledLocations || []}
            selectedPoint={selectedPoint}
            onPointChange={handlePointChange}
            shelters={shelters}
            onSearch={handleFindShelters}
            loading={shelterLoading}
            searched={shelterSearched}
            disabled={busy}
            disclaimer={disclaimer}
          />

        </div>
      )}

    </main>
  );
}