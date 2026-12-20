import { useEffect, useState } from "react";

import {
  Route,
  Clock,
  CloudFog,
  TriangleAlert,
  MapPin,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

import {
  formatDuration,
  getRiskClass,
} from "../../utils/navigation";

import {
  coordinatesOf,
} from "../../utils/dashboard";

const EMPTY_POINTS = [];

const RISK_TYPES = [
  {
    risk: "LOW",
    label: "Low",
    field: "lowRiskPoints",
    color: "text-green-400",
    bar: "bg-green-500",
  },
  {
    risk: "MEDIUM",
    label: "Medium",
    field: "mediumRiskPoints",
    color: "text-amber-400",
    bar: "bg-amber-500",
  },
  {
    risk: "HIGH",
    label: "High",
    field: "highRiskPoints",
    color: "text-red-400",
    bar: "bg-red-500",
  },
  {
    risk: "UNKNOWN",
    label: "Unknown",
    field: "unknownRiskPoints",
    color: "text-slate-400",
    bar: "bg-slate-500",
  },
];

function StatCard({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-line bg-canvas p-4">
      <div className="mb-4 inline-flex rounded-xl bg-brand/10 p-3 text-brand">
        {icon}
      </div>

      <p className="text-xs font-medium text-muted">
        {label}
      </p>

      <p className="mt-2 break-words text-2xl font-bold text-ink">
        {value}
      </p>
    </div>
  );
}

function usePlaceNames(points) {
  const [lookup, setLookup] = useState({
    points: null,
    names: {},
  });

  useEffect(() => {
    if (points.length === 0) return;

    const controller = new AbortController();

    async function fetchPlaceNames() {
      const names = {};

      for (let index = 0; index < points.length; index++) {
        if (controller.signal.aborted) return;

        const location = coordinatesOf(points[index]);

        if (!location) continue;

        try {
          const response = await fetch(
            `https://photon.komoot.io/reverse?lat=${location.latitude}&lon=${location.longitude}`,
            {
              signal: controller.signal,
            }
          );

          if (!response.ok) {
            throw new Error("Reverse geocoding failed");
          }

          const data = await response.json();

          const properties =
            data.features?.[0]?.properties;

          names[index] =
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

          names[index] = "Location unavailable";
        }

        if (!controller.signal.aborted) {
          setLookup({
            points,
            names: { ...names },
          });
        }
      }
    }

    fetchPlaceNames();

    return () => controller.abort();
  }, [points]);

  return lookup.points === points
    ? lookup.names
    : {};
}

export default function RouteSummary({ result }) {
  const sampledLocations =
    result?.sampledLocations || EMPTY_POINTS;

  const placeNames = usePlaceNames(sampledLocations);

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

  const riskStats = RISK_TYPES.map((item) => ({
    ...item,
    value: Math.max(
      0,
      Number(
        summary[item.field] ??
        sampledLocations.filter(
          (point) =>
            (point.riskLevel || "UNKNOWN") === item.risk
        ).length
      ) || 0
    ),
  }));

  const totalRiskPoints = riskStats.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Route analysis
          </h2>

          <p className="mt-1 text-xs text-muted">
            Weather-based journey assessment
          </p>
        </div>

        <span
          className={`rounded-full border px-4 py-2 text-xs font-semibold ${getRiskClass(risk)}`}
        >
          {risk} RISK
        </span>
      </div>

      {/* Route statistics */}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Route size={23} />}
          label="Total distance"
          value={
            distance?.value != null
              ? `${distance.value} ${distance.unit || "km"}`
              : "Unavailable"
          }
        />

        <StatCard
          icon={<Clock size={23} />}
          label="Estimated duration"
          value={formatDuration(duration?.value)}
        />

        <StatCard
          icon={<CloudFog size={23} />}
          label="Overall fog risk"
          value={risk}
        />
      </div>

      {/* Risk distribution */}
      <div className="rounded-2xl border border-line bg-canvas p-5">
        <div className="flex items-center gap-2">
          <BarChart3 size={20} className="text-brand" />

          <h3 className="font-semibold">
            Risk distribution
          </h3>
        </div>

        <p className="mt-2 text-xs text-muted">
          {summary.totalPoints ?? sampledLocations.length}
          {" "}sampled weather locations
        </p>

        {/* Distribution bar */}
        {totalRiskPoints > 0 && (
          <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-surface-raised">
            {riskStats.map((item) =>
              item.value > 0 ? (
                <div
                  key={item.label}
                  className={`${item.bar} transition-all duration-500`}
                  style={{
                    width: `${(item.value / totalRiskPoints) * 100}%`,
                  }}
                  title={`${item.label}: ${item.value} points`}
                />
              ) : null
            )}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {riskStats.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-line p-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${item.bar}`}
                />

                <span className="text-xs text-muted">
                  {item.label}
                </span>
              </div>

              <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>

              <p className="mt-1 text-xs text-muted">
                {totalRiskPoints > 0
                  ? Math.round(
                      (item.value / totalRiskPoints) * 100
                    )
                  : 0}
                %
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Route warnings */}
      {warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <div className="flex items-center gap-2 text-amber-400">
            <TriangleAlert size={21} />

            <h3 className="font-semibold">
              Route warnings
            </h3>
          </div>

          <div className="mt-4 space-y-3">
            {warnings.map((warning, index) => (
              <article
                key={index}
                className="rounded-xl border border-line bg-canvas p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">
                    Point {warning.pointNumber ?? index + 1}
                  </p>

                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs ${getRiskClass(warning.riskLevel)}`}
                  >
                    {warning.riskLevel || "UNKNOWN"}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {warning.message}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Sampled locations */}
      <div className="overflow-hidden rounded-2xl border border-line bg-canvas">
        <div className="border-b border-line p-5">
          <div className="flex items-center gap-2">
            <MapPin size={19} className="text-brand" />

            <h3 className="font-semibold">
              Sampled locations
            </h3>
          </div>

          <p className="mt-2 text-xs text-muted">
            Visibility observations along your route
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-raised/40 text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Point</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Risk</th>
              </tr>
            </thead>

            <tbody>
              {sampledLocations.map((point, index) => (
                <tr
                  key={index}
                  className="border-b border-line transition last:border-b-0 hover:bg-surface-raised/30"
                >
                  <td className="px-4 py-4 font-medium">
                    {point.pointNumber ?? index + 1}
                  </td>

                  <td className="min-w-32 px-4 py-4">
                    {!coordinatesOf(point)
                      ? "Location unavailable"
                      : placeNames[index] ||
                        "Finding location..."}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-muted">
                    {point.visibility ?? "Unavailable"}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${getRiskClass(point.riskLevel)}`}
                    >
                      {point.riskLevel || "UNKNOWN"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sampledLocations.length === 0 && (
          <p className="p-5 text-sm text-muted">
            No sampled weather locations available.
          </p>
        )}

        <p className="border-t border-line p-4 text-xs text-muted">
          Place names provided using OpenStreetMap data via Photon.
        </p>
      </div>

      {assessedAt && (
        <p className="text-xs text-muted">
          Assessment updated:{" "}
          {new Date(assessedAt).toLocaleString()}
        </p>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas p-4">
        <ShieldCheck
          size={19}
          className="shrink-0 text-brand"
        />

        <p className="text-xs leading-relaxed text-muted">
          FogLens provides advisory information based on
          sampled weather observations. It cannot guarantee
          road conditions, visibility or travel safety.
        </p>
      </div>
    </section>
  );
}