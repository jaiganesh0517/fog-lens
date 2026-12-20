
const { createWeather } = require("../models/wheather.model");

const WEATHER_API_URL =
  process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";

const getWeather = async (latitude, longitude) => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "visibility",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
    timezone: "GMT",
  });

  const response = await fetch(
    `${WEATHER_API_URL}?${params}`,
    {
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error("Weather API request failed");
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error("Weather data unavailable");
  }

  const weather = createWeather({
    latitude,
    longitude,
    visibility: data.current.visibility ?? null,
    temperature: data.current.temperature_2m ?? null,
    humidity: data.current.relative_humidity_2m ?? null,
    windSpeed: data.current.wind_speed_10m ?? null,
    observedAt: data.current.time
      ? `${data.current.time}Z`
      : null,
  });

  return {
    ...weather,
    observedAt: data.current.time
      ? `${data.current.time}Z`
      : null,
    weatherCode: data.current.weather_code ?? null,
    fetchedAt: new Date().toISOString(),
    dataType: "WEATHER_MODEL_ESTIMATE",
  };
};

module.exports = { getWeather };
