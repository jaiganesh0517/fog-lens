const { getWeather } = require("./weather.service");
const { generateNotification } = require("./notification.service");

const calculateFogRisk = (weather, eta) => {
  const { visibility, observedAt } = weather;

  const forecast = weather.dataType === "WEATHER_MODEL_FORECAST";
  const weatherTime = Date.parse(forecast ? weather.forecastAt : observedAt);
  const age = (forecast ? eta : Date.now()) - weatherTime;
  const invalidTime = forecast
    ? !Number.isFinite(eta) || Math.abs(age) > 30 * 60 * 1000
    : age > 60 * 60 * 1000 || age < -15 * 60 * 1000;

  // Missing or stale weather data
  if (
    !Number.isFinite(visibility) ||
    visibility < 0 ||
    !Number.isFinite(weatherTime) ||
    invalidTime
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


const analyzeFog = async (latitude, longitude, eta) => {
  const weather = await getWeather(latitude, longitude, eta);

  const risk = calculateFogRisk(weather, eta);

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