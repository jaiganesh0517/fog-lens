import { useEffect, useState } from "react";

import {
  Route,
  Clock,
  CloudFog,
  TriangleAlert,
} from "lucide-react";

import {
  formatDuration,
  getRiskClass,
} from "../../utils/navigation";

const EMPTY_LOCATIONS = [];

function getCoordinates(point) {
  if (
    point.latitude == null ||
    point.longitude == null ||
    String(point.latitude).trim() === "" ||
    String(point.longitude).trim() === ""
  ) {
    return null;
  }

  const latitude = Number(point.latitude);
  const longitude = Number(point.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
}

function StatCard({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-center gap-2 text-sm text-muted">
        {icon}
        {label}
      </div>

      <p className="mt-3 text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}

export default function RouteSummary({ result }) {
  const [locationLookup, setLocationLookup] = useState({
    locations: null,
    names: {},
  });

  const sampledLocations =
    result?.sampledLocations ?? EMPTY_LOCATIONS;

  const placeNames =
    locationLookup.locations === sampledLocations
      ? locationLookup.names
      : {};

  // Reverse geocoding
  useEffect(() => {
    if (!sampledLocations.length) {
      return;
    }

    const controller = new AbortController();

    const fetchPlaceNames = async () => {
      for (
        let index = 0;
        index < sampledLocations.length;
        index++
      ) {
        if (controller.signal.aborted) {
          return;
        }

        const point = sampledLocations[index];
        const coordinates = getCoordinates(point);

        if (!coordinates) {
          continue;
        }

        let name = "Location unavailable";

        try {
          const response = await fetch(
            `https://photon.komoot.io/reverse?lat=${coordinates.latitude}&lon=${coordinates.longitude}`,
            {
              signal: controller.signal,
            }
          );

          if (!response.ok) {
            throw new Error("Geocoding failed");
          }

          const data = await response.json();

          const properties =
            data.features?.[0]?.properties;

          name =
            properties?.name ||
            properties?.city ||
            properties?.town ||
            properties?.village ||
            properties?.county ||
            properties?.state ||
            "Location unavailable";
        } catch (error) {
          if (
            error.name === "AbortError" ||
            controller.signal.aborted
          ) {
            return;
          }
        }

        if (controller.signal.aborted) {
          return;
        }

        setLocationLookup((previous) => ({
          locations: sampledLocations,
          names: {
            ...(previous.locations === sampledLocations
              ? previous.names
              : {}),
            [index]: name,
          },
        }));
      }
    };

    fetchPlaceNames();

    return () => {
      controller.abort();
    };
  }, [sampledLocations]);

  if (!result) return null;

  const {
    distance,
    duration,
    riskLevel,
    warnings = [],
    summary = {},
    assessedAt,
  } = result;

  const risk = riskLevel || "UNKNOWN";

  const riskStats = [
    {
      label: "Low",
      value: summary.lowRiskPoints ?? 0,
      color: "text-green-400",
    },
    {
      label: "Medium",
      value: summary.mediumRiskPoints ?? 0,
      color: "text-amber-400",
    },
    {
      label: "High",
      value: summary.highRiskPoints ?? 0,
      color: "text-red-400",
    },
    {
      label: "Unknown",
      value: summary.unknownRiskPoints ?? 0,
      color: "text-slate-400",
    },
  ];

  return (
    <section className="space-y-5">

      {/* Route analysis heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">
          Route analysis
        </h2>

        <span
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${getRiskClass(risk)}`}
        >
          {risk} RISK
        </span>
      </div>

      {/* Route statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <StatCard
          icon={<Route size={18} className="text-brand" />}
          label="Distance"
          value={
            distance?.value != null
              ? `${distance.value} ${distance.unit || "km"}`
              : "Unavailable"
          }
        />

        <StatCard
          icon={<Clock size={18} className="text-brand" />}
          label="Estimated duration"
          value={formatDuration(duration?.value)}
        />

        <StatCard
          icon={<CloudFog size={18} className="text-brand" />}
          label="Overall fog risk"
          value={risk}
        />

      </div>

      {/* Risk distribution */}
      <div className="rounded-xl border border-line p-5">

        <h3 className="font-semibold">
          Risk distribution
        </h3>

        <p className="mt-1 text-xs text-muted">
          {summary.totalPoints ?? sampledLocations.length}
          {" "}sampled locations
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {riskStats.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-line p-3 text-center"
            >
              <p
                className={`text-2xl font-bold ${item.color}`}
              >
                {item.value}
              </p>

              <p className="mt-1 text-xs text-muted">
                {item.label}
              </p>
            </div>
          ))}
        </div>

      </div>

      {/* Route warnings */}
      {warnings.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">

          <div className="flex items-center gap-2 text-amber-400">

            <TriangleAlert size={20} />

            <h3 className="font-semibold">
              Route warnings
            </h3>

          </div>

          <div className="mt-4 space-y-3">
            {warnings.map((warning, index) => (
              <div
                key={index}
                className="rounded-lg border border-line p-3"
              >
                <div className="flex items-center justify-between gap-2">

                  <p className="font-medium">
                    Point {warning.pointNumber ?? index + 1}
                  </p>

                  <span
                    className={`rounded-full border px-2 py-1 text-xs ${getRiskClass(warning.riskLevel)}`}
                  >
                    {warning.riskLevel || "UNKNOWN"}
                  </span>

                </div>

                <p className="mt-2 text-sm text-muted">
                  {warning.message}
                </p>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* Sampled weather locations */}
      <div className="overflow-hidden rounded-xl border border-line">

        <div className="border-b border-line p-4">
          <h3 className="font-semibold">
            Sampled locations
          </h3>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3">Point</th>
                <th className="p-3">Location</th>
                <th className="p-3">Visibility</th>
                <th className="p-3">Risk</th>
              </tr>
            </thead>

            <tbody>
              {sampledLocations.map((point, index) => (
                <tr
                  key={index}
                  className="border-b border-line last:border-b-0"
                >

                  <td className="p-3 font-medium">
                    {point.pointNumber ?? index + 1}
                  </td>

                  <td className="p-3">
                    {!getCoordinates(point)
                      ? "Location unavailable"
                      : placeNames[index] ||
                        "Finding location..."}
                  </td>

                  <td className="p-3">
                    {point.visibility ?? "Unavailable"}
                  </td>

                  <td className="p-3">
                    <span
                      className={`whitespace-nowrap rounded-full border px-2 py-1 text-xs ${getRiskClass(point.riskLevel)}`}
                    >
                      {point.riskLevel || "UNKNOWN"}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>

        <p className="border-t border-line p-3 text-xs text-muted">
          Place names provided using OpenStreetMap data
          via Photon.
        </p>

      </div>

      {/* Assessment timestamp */}
      {assessedAt && (
        <p className="text-xs text-muted">
          Assessment time:{" "}
          {new Date(assessedAt).toLocaleString()}
        </p>
      )}

      {/* Safety disclaimer */}
      <p className="rounded-lg border border-line p-3 text-xs leading-relaxed text-muted">
        FogLens provides advisory information based on
        sampled weather observations. It cannot guarantee
        road conditions, visibility, or travel safety.
      </p>

    </section>
  );
}