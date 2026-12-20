const { summarizeRisk } = require("../utils/summarizeRisk");

const { randomUUID } = require("crypto");

const { getRoute } = require("../services/route.service");
const { analyzeFog } = require("../services/fog.service");
const { sampleRoute, planSampling } = require("../utils/routeSampler");

const analyzeRoute = async (req, res, next) => {
  try {
    const { source, destination } = req.body;

    // 1. Fetch driving route from OSRM
    const route = await getRoute(source, destination);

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
        try {
          const result = await analyzeFog(point.latitude, point.longitude);
          sampledLocations[index] = { ...result, pointNumber: index + 1 };
        } catch {
          sampledLocations[index] = {
            pointNumber: index + 1,
            ...point,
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
