
const OSRM_API_URL =
  process.env.OSRM_API_URL ||
  "https://router.project-osrm.org";

const getRoute = async (source, destination) => {
  const coordinates =
    `${source.longitude},${source.latitude};` +
    `${destination.longitude},${destination.latitude}`;

  const url =
    `${OSRM_API_URL}/route/v1/driving/${coordinates}` +
    "?overview=full&geometries=geojson&steps=false";

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error("OSRM route request failed");
  }

  const data = await response.json();

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error("Driving route not found");
  }

  const route = data.routes[0];

  return {
    distance: route.distance,
    duration: route.duration,
    geometry: route.geometry,
  };
};

module.exports = { getRoute };
