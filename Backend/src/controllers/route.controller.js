
const { randomUUID } = require("crypto");

const { getRoute } = require("../services/route.service");
const { analyzeFog } = require("../services/fog.service");
const { sampleRoute } = require("../utils/routeSampler");

const analyzeRoute = async (req, res, next) => {
  try {
    const { source, destination } = req.body;

    // 1. Fetch driving route from OSRM
    const route = await getRoute(source, destination);

    // 2. Extract five locations along the route
    const points = sampleRoute(
      route.geometry.coordinates,
      5
    );

    // 3. Analyze fog at each location
    const sampledLocations = await Promise.all(
      points.map(async (point, index) => {
        try {
          const result = await analyzeFog(
            point.latitude,
            point.longitude
          );

          return {
            pointNumber: index + 1,
            ...result,
          };
        } catch (error) {
          return {
            pointNumber: index + 1,
            ...point,
            visibility: null,
            riskLevel: "UNKNOWN",
            color: "gray",
            advisory: "Weather data unavailable",
          };
        }
      })
    );

    // 4. Calculate overall route risk
    const riskLevels = sampledLocations.map(
      (point) => point.riskLevel
    );

    let riskLevel = "LOW";

    if (riskLevels.includes("HIGH")) {
      riskLevel = "HIGH";
    } else if (riskLevels.includes("UNKNOWN")) {
      riskLevel = "UNKNOWN";
    } else if (riskLevels.includes("MEDIUM")) {
      riskLevel = "MEDIUM";
    }

    // 5. Generate warnings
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

        summary: {
          totalPoints: sampledLocations.length,
          highRiskPoints: riskLevels.filter(
            (risk) => risk === "HIGH"
          ).length,
          mediumRiskPoints: riskLevels.filter(
            (risk) => risk === "MEDIUM"
          ).length,
          lowRiskPoints: riskLevels.filter(
            (risk) => risk === "LOW"
          ).length,
          unknownRiskPoints: riskLevels.filter(
            (risk) => risk === "UNKNOWN"
          ).length,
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
