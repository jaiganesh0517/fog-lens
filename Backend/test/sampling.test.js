const test = require("node:test");
const assert = require("node:assert/strict");
const { sampleRoute, planSampling } = require("../src/utils/routeSampler");

for (const [metres, count, capped] of [
  [500, 2, false], [10000, 2, false], [10001, 3, false],
  [134870, 15, false], [140000, 15, false], [140001, 15, true], [900000, 15, true],
]) {
  test("sampling plan for " + metres + " metres", () => {
    assert.deepEqual(planSampling(metres), { count, capped });
  });
}

test("repeated vertices and uneven spacing", () => {
  const samples = sampleRoute([[0,0],[0,0],[0.1,0],[1,0]], 3);
  assert.deepEqual(samples.map(p => p.longitude), [0,0.5,1]);
});
test("zero length yields one location", () => {
  assert.equal(sampleRoute([[0,0],[0,0]]).length, 1);
});
test("reject malformed inputs", () => {
  assert.throws(() => planSampling(NaN));
  assert.throws(() => sampleRoute([[0,100]]));
  assert.throws(() => sampleRoute([[1,1]], 16));
});

test("route keeps order, bounds concurrency and reports missing data", async () => {
  const route = require("../src/services/route.service");
  const fog = require("../src/services/fog.service");
  let active = 0, peak = 0;
  route.getRoute = async () => ({
    distance: 134870, duration: 5880, geometry: { coordinates: [[80,26],[81,26]] }
  });
  fog.analyzeFog = async (latitude, longitude) => {
    peak = Math.max(peak, ++active);
    await new Promise(resolve => setTimeout(resolve, longitude === 80 ? 10 : 1));
    active--;
    if (longitude === 81) throw Error("simulated outage");
    return { latitude, longitude, riskLevel: "LOW" };
  };
  const { analyzeRoute } = require("../src/controllers/route.controller");
  const res = { status(code) { assert.equal(code, 200); return this; }, json(r) { return r; } };
  const { data } = await analyzeRoute({ body: {} }, res, e => { throw e; });
  assert.equal(peak, 5);
  assert.equal(data.summary.totalPoints, 15);
  assert.equal(data.summary.unknownRiskPoints, 1);
  assert.equal(data.riskLevel, "UNKNOWN");
  assert.equal(data.sampling.averageSpacingKm, 9.63);
  assert.equal(data.sampledLocations[0].longitude, 80);
  assert.equal(data.warnings[0].pointNumber, 15);
});
