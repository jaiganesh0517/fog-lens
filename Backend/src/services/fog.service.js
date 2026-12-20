const { getWeather } = require("./weather.service");
const { generateNotification } = require("./notification.service");

const calculateFogRisk = (weather) => {
  const { visibility, observedAt } = weather;

  const weatherTime = Date.parse(observedAt);
  const age = Date.now() - weatherTime;

  // Missing or stale weather data
  if (
    !Number.isFinite(visibility) ||
    visibility < 0 ||
    !Number.isFinite(weatherTime) ||
    age > 60 * 60 * 1000 ||
    age < -15 * 60 * 1000
  ) {
    return {
      riskLevel: "UNKNOWN",
      color: "gray",
      advisory: "Reliable visibility data unavailable. Drive cautiously.",
    };
  }

  // Prototype visibility bands in metres.
  if (visibility < 50) {
    return {
      riskLevel: "SEVERE",
      color: "red",
      advisory: "Very poor estimated visibility. Check local conditions.",
    };
  }

  // High fog risk
  if (visibility < 200) {
    return {
      riskLevel: "HIGH",
      color: "orange",
      advisory:
        "Reduce speed cautiously, increase following distance and consider a safe stopping location.",
    };
  }

  // Medium fog risk
  if (visibility <= 1000) {
    return {
      riskLevel: "MEDIUM",
      color: "yellow",
      advisory:
        "Reduced visibility expected. Maintain additional following distance.",
    };
  }

  // Low fog risk
  return {
    riskLevel: "LOW",
    color: "green",
    advisory:
      "Lower estimated fog risk. Follow traffic rules and actual road conditions.",
  };
};


const analyzeFog = async (latitude, longitude) => {
  const weather = await getWeather(latitude, longitude);

  const risk = calculateFogRisk(weather);

  const assessment = {
    ...weather,
    ...risk,
    latitude,
    longitude,
    incompleteData: risk.riskLevel === "UNKNOWN",
    assessedAt: new Date().toISOString(),
  };

  const notification = generateNotification({
    ...assessment,
    sampledLocations: [assessment],
  });

  return {
    ...assessment,
    notification,
  };
};


module.exports = {
  calculateFogRisk,
  analyzeFog,
};