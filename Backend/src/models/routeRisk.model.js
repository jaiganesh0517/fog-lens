const createRouteRisk = (data) => {
  return {
    routeId: data.routeId,
    userId: data.userId,
    source: data.source,
    destination: data.destination,
    riskLevel: data.riskLevel,
    sampledLocations: data.sampledLocations || [],
    warnings: data.warnings || [],
    assessedAt: new Date().toISOString(),
  };
};

module.exports = { createRouteRisk };