
const { analyzeFog } = require("../services/fog.service");

const assessRouteRisk = async (req, res, next) => {
  try {
    const { points } = req.body;

    // Analyze all sampled locations in parallel
    const sampledLocations = await Promise.all(
      points.map(async ({ latitude, longitude }) => {
        try {
          return await analyzeFog(latitude, longitude);
        } catch (error) {
          return {
            latitude,
            longitude,
            visibility: null,
            riskLevel: "UNKNOWN",
            color: "gray",
            advisory: "Weather data unavailable",
          };
        }
      })
    );

    const riskLevels = sampledLocations.map(
      (location) => location.riskLevel
    );

    let overallRisk = "LOW";

    if (riskLevels.includes("HIGH")) {
      overallRisk = "HIGH";
    } else if (riskLevels.includes("UNKNOWN")) {
      overallRisk = "UNKNOWN";
    } else if (riskLevels.includes("MEDIUM")) {
      overallRisk = "MEDIUM";
    }

    const warnings = sampledLocations
      .filter((location) => location.riskLevel !== "LOW")
      .map((location) => ({
        latitude: location.latitude,
        longitude: location.longitude,
        riskLevel: location.riskLevel,
        message: location.advisory,
      }));

    return res.status(200).json({
      success: true,
      message: "Route risk analysis completed",
      data: {
        riskLevel: overallRisk,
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
        sampledLocations,
        warnings,
        assessedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { assessRouteRisk };
