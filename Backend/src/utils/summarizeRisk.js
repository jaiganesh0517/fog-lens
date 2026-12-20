// Preserve known hazards while reporting missing coverage separately.
const priority = ["SEVERE", "HIGH", "UNKNOWN", "MEDIUM", "LOW"];

function summarizeRisk(points) {
  const counts = Object.fromEntries(priority.map(level => [level, 0]));
  for (const { riskLevel } of points) {
    counts[priority.includes(riskLevel) ? riskLevel : "UNKNOWN"]++;
  }
  return {
    riskLevel: priority.find(level => counts[level]) ?? "UNKNOWN",
    totalPoints: points.length,
    severeRiskPoints: counts.SEVERE,
    highRiskPoints: counts.HIGH,
    mediumRiskPoints: counts.MEDIUM,
    lowRiskPoints: counts.LOW,
    unknownRiskPoints: counts.UNKNOWN,
    incompleteData: !points.length || counts.UNKNOWN > 0,
  };
}

module.exports = { summarizeRisk };
