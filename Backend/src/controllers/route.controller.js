const { summarizeRisk } = require("../utils/summarizeRisk");

const { randomUUID } = require("crypto");

const { getRoute } = require("../services/route.service");
const { analyzeFog } = require("../services/fog.service");
const { sampleRoute, planSampling } = require("../utils/routeSampler");

const analyzeRoute = async (req, res, next) => {
  try {
    const { source, destination } = req.body;

    const departure = Date.now();
    // 1. Fetch driving route from OSRM
    const route = await getRoute(source, destination);

    if (!Number.isFinite(route.duration) || route.duration < 0) {
      throw new Error("Invalid route duration");
    }
    const plan = planSampling(route.distance);
    const points = sampleRoute(route.geometry.coordinates, plan.count);
    if (route.distance > 0 && points.length < 2) {
      throw new Error("Nonzero route has no usable geometry");
    }

    // Keep weather calls bounded per route and preserve geographic order.
    const sampledLocations = new Array(points.length);
    let nextIndex = 0;
    async function worker() {
      while (nextIndex < points.length) {
        const index = nextIndex++;
        const point = points[index];
        // Equal-distance samples, assuming uniform speed between endpoints.
        const fraction = index / Math.max(1, points.length - 1);
        const eta = departure + Math.round(route.duration * 1000 * fraction);
        const estimatedArrivalAt = new Date(eta).toISOString();
        try {
          const result = await analyzeFog(point.latitude, point.longitude, eta);
          sampledLocations[index] = { ...result, estimatedArrivalAt, pointNumber: index + 1 };
        } catch {
          sampledLocations[index] = {
            pointNumber: index + 1,
            ...point,
            estimatedArrivalAt,
            forecastAt: null,
            visibility: null,
            riskLevel: "UNKNOWN",
            incompleteData: true,
            color: "gray",
            advisory: "Weather data unavailable",
          };
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(5, points.length) }, worker));

    // 4. Calculate overall route risk
    const { riskLevel, ...summary } = summarizeRisk(sampledLocations);

    const warnings = sampledLocations
      .filter((point) => point.riskLevel !== "LOW")
      .map((point) => ({
        pointNumber: point.pointNumber,
        latitude: point.latitude,
        longitude: point.longitude,
        riskLevel: point.riskLevel,
        message: point.advisory,
      }));

    // 6. Return complete route analysis
    return res.status(200).json({
      success: true,
      message: "Route analyzed successfully",
      data: {
        routeId: randomUUID(),
        departureAt: new Date(departure).toISOString(),
        etaMethod: "UNIFORM_SPEED",
        forecastMethod: "NEAREST_HOUR_UTC",
        source,
        destination,

        distance: {
          value: Number((route.distance / 1000).toFixed(2)),
          unit: "km",
        },

        duration: {
          value: Math.round(route.duration / 60),
          unit: "minutes",
        },

        geometry: route.geometry,
        riskLevel,

        summary,
        sampling: {
          capped: plan.capped,
          averageSpacingKm: points.length > 1
            ? Number((route.distance / 1000 / (points.length - 1)).toFixed(2))
            : 0,
        },
        sampledLocations,
        warnings,
        assessedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { analyzeRoute };
