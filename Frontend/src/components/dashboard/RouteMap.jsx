import { useEffect, useRef } from "react";
import L from "leaflet";

import {
  Map,
  MapPin,
  Navigation,
  CloudFog,
} from "lucide-react";

import "leaflet/dist/leaflet.css";

import {
  coordinatesOf,
  locationLabel,
  routeLatLngs,
  shelterCoordinates,
} from "../../utils/dashboard";

import {
  getRiskColor,
} from "../../utils/navigation";

const LEGEND = [
  {
    label: "Low risk",
    risk: "LOW",
  },
  {
    label: "Medium risk",
    risk: "MEDIUM",
  },
  {
    label: "High risk",
    risk: "HIGH",
  },
  {
    label: "Unknown",
    risk: "UNKNOWN",
  },
];

function safeTooltip(text) {
  const element = document.createElement("span");
  element.textContent = String(text);
  return element;
}

export default function RouteMap({
  source,
  destination,
  result,
  selection,
  onPick,
  disabled,
  shelters = [],
  selectedPoint,
  onPointSelect,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  const sourceLocation = coordinatesOf(source);
  const destinationLocation = coordinatesOf(destination);

  const sourceLat = sourceLocation?.latitude;
  const sourceLon = sourceLocation?.longitude;

  const destinationLat = destinationLocation?.latitude;
  const destinationLon = destinationLocation?.longitude;

  const sourceName = locationLabel(source);
  const destinationName = locationLabel(destination);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
    }).setView([26.8467, 80.9462], 7);

    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      map.remove();

      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Map location selection
  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    function handleClick(event) {
      if (disabled || !selection) return;

      onPick({
        name:
          selection === "source"
            ? "Source selected on map"
            : "Destination selected on map",
        latitude: event.latlng.lat.toFixed(6),
        longitude: event.latlng.lng.toFixed(6),
      });
    }

    map.on("click", handleClick);

    map.getContainer().style.cursor =
      selection && !disabled ? "crosshair" : "";

    return () => {
      map.off("click", handleClick);
      map.getContainer().style.cursor = "";
    };
  }, [selection, disabled, onPick]);

  // Draw route, endpoints and risk markers
  useEffect(() => {
    const layer = layerRef.current;

    if (!layer) return;

    layer.clearLayers();

    const routePoints = routeLatLngs(result);

    if (routePoints.length > 1) {
      L.polyline(routePoints, {
        color: "#38bdf8",
        weight: 6,
        opacity: 0.9,
      }).addTo(layer);
    }

    const points = result?.sampledLocations || [];

    points.forEach((point, index) => {
      const location = coordinatesOf(point);

      if (!location) return;

      const color = getRiskColor(
        point.riskLevel || "UNKNOWN"
      );

      const marker = L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: selectedPoint === index ? 10 : 7,
          color: "#ffffff",
          weight: selectedPoint === index ? 3 : 1.5,
          fillColor: color,
          fillOpacity: 0.95,
          bubblingMouseEvents: false,
        }
      ).addTo(layer);

      marker.bindTooltip(
        safeTooltip(
          `Point ${point.pointNumber ?? index + 1} — ${point.riskLevel || "UNKNOWN"} risk`
        )
      );

      marker.on("click", () => {
        if (!disabled) {
          onPointSelect?.(index);
        }
      });
    });

    // Shelter markers
    shelters.forEach((shelter) => {
      const location = shelterCoordinates(shelter);

      if (!location) return;

      L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: 7,
          color: "#ffffff",
          weight: 2,
          fillColor: "#a855f7",
          fillOpacity: 0.95,
          bubblingMouseEvents: false,
        }
      )
        .addTo(layer)
        .bindTooltip(
          safeTooltip(
            shelter.name || "Nearby stopping location"
          )
        );
    });

    // Source marker
    if (sourceLat != null && sourceLon != null) {
      L.circleMarker([sourceLat, sourceLon], {
        radius: 11,
        color: "#ffffff",
        weight: 3,
        fillColor: "#22c55e",
        fillOpacity: 1,
        bubblingMouseEvents: false,
      })
        .addTo(layer)
        .bindTooltip(
          safeTooltip(`Source: ${sourceName}`)
        );
    }

    // Destination marker
    if (
      destinationLat != null &&
      destinationLon != null
    ) {
      L.circleMarker(
        [destinationLat, destinationLon],
        {
          radius: 11,
          color: "#ffffff",
          weight: 3,
          fillColor: "#ef4444",
          fillOpacity: 1,
          bubblingMouseEvents: false,
        }
      )
        .addTo(layer)
        .bindTooltip(
          safeTooltip(`Destination: ${destinationName}`)
        );
    }
  }, [
    sourceLat,
    sourceLon,
    sourceName,
    destinationLat,
    destinationLon,
    destinationName,
    result,
    shelters,
    selectedPoint,
    onPointSelect,
    disabled,
  ]);

  // Fit map only when route or endpoints change
  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    const points = routeLatLngs(result);

    if (sourceLat != null && sourceLon != null) {
      points.push([sourceLat, sourceLon]);
    }

    if (
      destinationLat != null &&
      destinationLon != null
    ) {
      points.push([destinationLat, destinationLon]);
    }

    if (points.length === 1) {
      map.setView(points[0], 12);
    } else if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), {
        padding: [35, 35],
        maxZoom: 14,
      });
    }
  }, [
    result,
    sourceLat,
    sourceLon,
    destinationLat,
    destinationLon,
  ]);

  return (
    <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand/10 p-2.5 text-brand">
            <Map size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-ink">
              Route explorer
            </h2>

            <p className="text-xs text-muted">
              Interactive navigation map
            </p>
          </div>
        </div>

        {result ? (
          <span className="flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs text-brand">
            <CloudFog size={15} />
            Analysis available
          </span>
        ) : (
          <span className="text-xs text-muted">
            Awaiting route
          </span>
        )}
      </div>

      {selection && (
        <div className="flex items-center gap-2 border-b border-line bg-brand/5 px-4 py-3 text-xs text-brand">
          <MapPin size={16} className="shrink-0" />

          Click the map to select your {selection}.
        </div>
      )}

      <div className="relative z-0 flex-1">
        <div
          ref={containerRef}
          aria-label="Interactive route map"
          className="h-full min-h-[400px] w-full lg:min-h-[510px]"
        />
      </div>

      <div className="space-y-3 border-t border-line p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-ink">
          <Navigation size={14} />
          Map legend
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {LEGEND.map((item) => (
            <div
              key={item.risk}
              className="flex items-center gap-2 text-xs text-muted"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: getRiskColor(item.risk),
                }}
              />

              {item.label}
            </div>
          ))}

          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
            Stopping location
          </div>
        </div>

        <p className="text-xs text-muted">
          Risk markers represent sampled weather
          locations, not continuous road conditions.
        </p>
      </div>
    </section>
  );
}