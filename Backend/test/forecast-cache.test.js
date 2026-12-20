const test = require("node:test");
const assert = require("node:assert/strict");
const { cachedForecast } = require("../src/services/forecastCache");

function fixture() {
  const map = new Map();
  const redis = {
    get: key => map.get(key),
    set(key, value, mode, ttl) {
      assert.equal(mode, "EX");
      assert.equal(ttl, 300);
      map.set(key, value);
    },
  };
  let calls = 0;
  const run = (lat = 26, eta = 0, visibility = 0) =>
    cachedForecast(lat, 81, eta, async () => {
      calls++;
      if (visibility === "error") throw Error("provider failed");
      return {
        latitude: lat, longitude: 81, visibility,
        dataType: "WEATHER_MODEL_FORECAST",
        forecastAt: new Date(Math.round(eta / 3600000) * 3600000).toISOString(),
        fetchedAt: new Date().toISOString(),
      };
    }, async () => redis);
  return { run, redis, calls: () => calls };
}

test("same hour reuses zero visibility and original fetch time", async () => {
  const f = fixture();
  const first = await f.run();
  assert.equal(first.forecastCache, "MISS");
  const second = await f.run(26, 60000);
  assert.equal(second.forecastCache, "HIT");
  assert.equal(second.fetchedAt, first.fetchedAt);
  assert.equal(second.visibility, 0);
  assert.equal(f.calls(), 1);
});
test("hour boundary and distinct coordinates cause misses", async () => {
  const f = fixture();
  await f.run(); await f.run(26, 1800000); await f.run(26.001);
  assert.equal(f.calls(), 3);
});
test("concurrent duplicates share one lookup", async () => {
  const f = fixture();
  await Promise.all([f.run(), f.run(), f.run()]);
  assert.equal(f.calls(), 1);
});
test("missing visibility is never cached", async () => {
  const f = fixture();
  await f.run(26, 0, null); await f.run();
  assert.equal(f.calls(), 2);
});
test("provider errors allow retries", async () => {
  const f = fixture();
  await assert.rejects(f.run(26,0,"error"), /provider failed/);
  assert.equal((await f.run()).forecastCache, "MISS");
});
for (const method of ["get", "set"]) {
  test("Redis " + method + " failure preserves forecast", async () => {
    const f = fixture();
    f.redis[method] = () => { throw Error("offline"); };
    assert.equal((await f.run()).forecastCache, "BYPASS");
  });
}
test("expired data triggers refresh", async () => {
  const f = fixture();
  await f.run();
  const get = f.redis.get;
  f.redis.get = key => JSON.stringify({...JSON.parse(get(key)), fetchedAt: new Date(0).toISOString()});
  assert.equal((await f.run()).forecastCache, "MISS");
});
