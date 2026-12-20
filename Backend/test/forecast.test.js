const test = require("node:test");
const assert = require("node:assert/strict");
const { getWeather } = require("../src/services/weather.service");
const { analyzeFog, calculateFogRisk } = require("../src/services/fog.service");
const routing = require("../src/services/route.service");
const start = Date.parse("2026-12-20T23:00:00Z");
const minute = 60000;

function fixture(t, visibility = [7000, 400, 20]) {
  t.mock.method(global, "fetch", async url => {
    const params = new URL(url).searchParams;
    if (params.has("current")) return Response.json({ current: {
      visibility: 7000, time: "2026-12-20T23:00"
    } });
    assert.equal(params.get("timeformat"), "unixtime");
    assert.ok(params.get("hourly").split(",").includes("visibility"));
    return Response.json({ hourly: {
      time: [0,1,2].map(i => start / 1000 + i * 3600), visibility
    } });
  });
}
for (const [offset, expected] of [[0,"LOW"],[29,"LOW"],[30,"MEDIUM"],
  [89,"MEDIUM"],[98,"SEVERE"],[151,"UNKNOWN"]]) {
  test("forecast at +" + offset + " min", async t => {
    fixture(t);
    const result = await analyzeFog(26,81,start + offset * minute);
    assert.equal(result.riskLevel, expected);
    assert.equal(result.observedAt, null);
    assert.equal(result.incompleteData, expected === "UNKNOWN");
  });
}
test("missing visibility remains unknown", async t => {
  fixture(t, [null]);
  assert.equal((await analyzeFog(26,81,start)).riskLevel, "UNKNOWN");
});
test("current endpoint retains its observation timestamp", async t => {
  fixture(t);
  assert.equal((await getWeather(26,81)).observedAt, "2026-12-20T23:00Z");
});
test("future observation remains invalid", () => {
  const observedAt = new Date(Date.now() + 60 * minute).toISOString();
  assert.equal(calculateFogRisk({visibility: 4000, observedAt}).riskLevel, "UNKNOWN");
});
test("98 minute route crosses midnight and preserves severe forecast", async t => {
  fixture(t);
  t.mock.method(Date, "now", () => start);
  t.mock.method(routing, "getRoute", async () => ({
    distance: 134870, duration: 5880, geometry: { coordinates: [[80,26],[81,26]] }
  }));
  const { analyzeRoute } = require("../src/controllers/route.controller");
  const res = { status() { return this; }, json(r) { return r; } };
  const { data } = await analyzeRoute({body:{}}, res, e => {throw e;});
  assert.equal(data.sampledLocations.length, 15);
  data.sampledLocations.forEach((p,i) =>
    assert.equal(Date.parse(p.estimatedArrivalAt), start + i * 7 * minute));
  assert.equal(data.sampledLocations.at(-1).forecastAt,"2026-12-21T01:00:00.000Z");
  assert.equal(data.riskLevel, "SEVERE");
  assert.equal(data.summary.incompleteData, false);
});
