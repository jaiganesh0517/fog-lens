const TTL = 300;
const pending = new Map();

async function bounded(work) {
  let timer;
  try {
    return await Promise.race([
      work(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Cache timeout")), 250);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function cachedForecast(lat, lon, eta, load, connect) {
  const hour = Math.round(eta / 3600000);
  const key = `foglens:forecast:v1:${lat}:${lon}:${hour}`;
  const valid = item => {
    const age = Date.now() - Date.parse(item?.fetchedAt);
    return item?.dataType === "WEATHER_MODEL_FORECAST" &&
      item.latitude === lat && item.longitude === lon &&
      Date.parse(item.forecastAt) === hour * 3600000 &&
      Number.isFinite(item.visibility) && item.visibility >= 0 &&
      age >= 0 && age < TTL * 1000;
  };

  async function resolve() {
    let redis;
    try {
      const raw = await bounded(async () => {
        redis = await connect();
        return redis.get(key);
      });
      if (raw) {
        const hit = JSON.parse(raw);
        if (valid(hit)) return { ...hit, forecastCache: "HIT" };
      }
    } catch {
      redis = null;
    }
    const item = await load();
    if (redis && valid(item)) {
      try {
        await bounded(() => redis.set(key, JSON.stringify(item), "EX", TTL));
        return { ...item, forecastCache: "MISS" };
      } catch {
        // Weather can still be returned when Redis writes fail.
      }
    }
    return { ...item, forecastCache: "BYPASS" };
  }

  if (pending.has(key)) return pending.get(key);
  const promise = resolve();
  pending.set(key, promise);
  try {
    return await promise;
  } finally {
    pending.delete(key);
  }
}

module.exports = { cachedForecast };
