
const { createWeather } = require("../models/weather.model");

const WEATHER_API_URL =
  process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";

const fetchWeather = async (latitude, longitude, eta) => {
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

  if (eta !== undefined) {
    params.set("hourly", params.get("current"));
    params.delete("current");
    params.set("timeformat", "unixtime");
    params.set("forecast_days", "3");
  }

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

  if (eta !== undefined) {
    const hour = Math.round(eta / 3600000) * 3600;
    const series = data?.hourly;
    const i = Array.isArray(series?.time) ? series.time.indexOf(hour) : -1;
    const read = key => {
      const values = series?.[key];
      return i >= 0 && Array.isArray(values) && Number.isFinite(values[i])
        ? values[i] : null;
    };
    return {
      latitude, longitude,
      visibility: read("visibility"),
      temperature: read("temperature_2m"),
      humidity: read("relative_humidity_2m"),
      windSpeed: read("wind_speed_10m"),
      weatherCode: read("weather_code"),
      observedAt: null,
      forecastAt: i < 0 ? null : new Date(hour * 1000).toISOString(),
      fetchedAt: new Date().toISOString(),
      source: "Open-Meteo",
      dataType: "WEATHER_MODEL_FORECAST",
    };
  }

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

const { cachedForecast } = require("./forecastCache");

function getWeather(latitude, longitude, eta) {
  const load = () => fetchWeather(latitude, longitude, eta);
  if (eta === undefined || process.env.FORECAST_CACHE_ENABLED !== "true") {
    return load();
  }
  return cachedForecast(latitude, longitude, eta, load,
    () => require("../config/redis").getRedis());
}

module.exports = { getWeather };
