const createWeather = (data) => {
  return {
    latitude: data.latitude,
    longitude: data.longitude,
    visibility: data.visibility,
    temperature: data.temperature,
    humidity: data.humidity,
    windSpeed: data.windSpeed,
    observedAt: data.observedAt || new Date().toISOString(),
    source: "Open-Meteo",
  };
};

module.exports = { createWeather };