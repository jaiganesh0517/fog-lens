const toRadians = (degree) => degree * (Math.PI / 180);

const getDistance = (point1, point2) => {
  const [lon1, lat1] = point1;
  const [lon2, lat2] = point2;

  const R = 6371000;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)));
};

const MAX_POINTS = 15;
const TARGET_METRES = 10000;

function planSampling(distance) {
  if (!Number.isFinite(distance) || distance < 0) {
    throw new Error("Invalid route distance");
  }
  const requested = Math.max(2, Math.ceil(distance / TARGET_METRES) + 1);
  return { count: Math.min(requested, MAX_POINTS), capped: requested > MAX_POINTS };
}

const sampleRoute = (coordinates, count) => {
  if (!Array.isArray(coordinates) || !coordinates.length) {
    throw new Error("Invalid route coordinates");
  }

  for (const point of coordinates) {
    if (!Array.isArray(point) || !Number.isFinite(point[0]) ||
        !Number.isFinite(point[1]) || Math.abs(point[0]) > 180 || Math.abs(point[1]) > 90) {
      throw new Error("Invalid route coordinates");
    }
  }

  if (count !== undefined && (!Number.isInteger(count) || count < 2 || count > MAX_POINTS)) {
    throw new Error(`Sample count must be between 2 and ${MAX_POINTS}`);
  }

  const distances = [0];

  for (let i = 1; i < coordinates.length; i++) {
    distances.push(
      distances[i - 1] +
        getDistance(coordinates[i - 1], coordinates[i])
    );
  }

  const totalDistance = distances[distances.length - 1];

  const formatPoint = ([longitude, latitude]) => ({
    latitude,
    longitude,
  });

  if (totalDistance === 0) {
    return [formatPoint(coordinates[0])];
  }

  count ??= planSampling(totalDistance).count;
  const sampledPoints = [];

  for (let i = 0; i < count; i++) {
    const target = (totalDistance * i) / (count - 1);

    if (i === 0) {
      sampledPoints.push(formatPoint(coordinates[0]));
      continue;
    }

    if (i === count - 1) {
      sampledPoints.push(
        formatPoint(coordinates[coordinates.length - 1])
      );
      continue;
    }

    let index = distances.findIndex(
      (distance) => distance >= target
    );

    const previous = coordinates[index - 1];
    const current = coordinates[index];

    const segmentLength =
      distances[index] - distances[index - 1];

    const ratio = segmentLength
      ? (target - distances[index - 1]) / segmentLength
      : 0;

    const longitude =
      previous[0] + (current[0] - previous[0]) * ratio;

    const latitude =
      previous[1] + (current[1] - previous[1]) * ratio;

    sampledPoints.push({ latitude, longitude });
  }

  return sampledPoints;
};

module.exports = { sampleRoute, planSampling };
