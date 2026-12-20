import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  getRiskColor,
  parseLocation,
} from "../../utils/navigation";

const INITIAL_CENTER = [26.8467, 80.9462];

const createTooltip = (label) => {
  const element = document.createElement("span");
  element.textContent = label;
  return element;
};

export default function RouteMap({
  source,
  destination,
  result,
  selection,
  onPick,
  disabled,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  // Initialize Leaflet
  useEffect(() => {
    const map = L.map(mapContainerRef.current).setView(
      INITIAL_CENTER,
      7
    );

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

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Handle map clicks
  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    const handleClick = (event) => {
      if (disabled || !selection) return;

      onPick({
        latitude: event.latlng.lat.toFixed(6),
        longitude: event.latlng.lng.toFixed(6),
      });
    };

    map.on("click", handleClick);

    return () => {
      map.off("click", handleClick);
    };
  }, [selection, onPick, disabled]);

  // Draw route and risk markers
  useEffect(() => {
    const map = mapRef.current;
    const layers = layerRef.current;

    if (!map || !layers) return;

    layers.clearLayers();

    const routeCoordinates =
      result?.geometry?.coordinates || [];

    const positions = routeCoordinates.map(
      ([longitude, latitude]) => [latitude, longitude]
    );

    if (positions.length > 1) {
      const route = L.polyline(positions, {
        color: "#38bdf8",
        weight: 5,
        opacity: 0.9,
      }).addTo(layers);

      map.fitBounds(route.getBounds(), {
        padding: [35, 35],
      });
    }

    // Source marker
    const validSource = parseLocation(source);

    if (validSource) {
      L.circleMarker(
        [
          validSource.latitude,
          validSource.longitude,
        ],
        {
          radius: 10,
          color: "#ffffff",
          weight: 2,
          fillColor: "#22c55e",
          fillOpacity: 1,
        }
      )
        .bindTooltip("Source")
        .addTo(layers);
    }

    // Destination marker
    const validDestination = parseLocation(destination);

    if (validDestination) {
      L.circleMarker(
        [
          validDestination.latitude,
          validDestination.longitude,
        ],
        {
          radius: 10,
          color: "#ffffff",
          weight: 2,
          fillColor: "#ef4444",
          fillOpacity: 1,
        }
      )
        .bindTooltip("Destination")
        .addTo(layers);
    }

    // Fog-risk markers
    result?.sampledLocations?.forEach((point, index) => {
      const location = parseLocation(point);

      if (!location) return;

      const risk = point.riskLevel || "UNKNOWN";

      L.circleMarker(
        [location.latitude, location.longitude],
        {
          radius: 8,
          color: "#ffffff",
          weight: 2,
          fillColor: getRiskColor(risk),
          fillOpacity: 1,
        }
      )
        .bindTooltip(
          createTooltip(
            `Point ${index + 1}: ${risk} risk`
          )
        )
        .addTo(layers);
    });

    if (!positions.length && validSource) {
      const bounds = [
        [validSource.latitude, validSource.longitude],
      ];

      if (validDestination) {
        bounds.push([
          validDestination.latitude,
          validDestination.longitude,
        ]);
      }

      map.fitBounds(bounds, {
        padding: [35, 35],
        maxZoom: 12,
      });
    }
  }, [source, destination, result]);

  return (
    <section className="overflow-hidden rounded-2xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <div>
          <h2 className="font-bold">Route map</h2>

          <p className="mt-1 text-xs text-muted">
            {selection
              ? `Click on the map to select your ${selection}.`
              : "Explore the route and fog-risk locations."}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          {[
            ["LOW", "Low"],
            ["MEDIUM", "Medium"],
            ["HIGH", "High"],
            ["UNKNOWN", "Unknown"],
          ].map(([risk, label]) => (
            <span
              key={risk}
              className="flex items-center gap-1.5"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: getRiskColor(risk),
                }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div
        ref={mapContainerRef}
        className="relative z-0 h-[430px] w-full bg-slate-800 lg:h-[510px]"
        aria-label="Interactive navigation map"
      />
    </section>
  );
}