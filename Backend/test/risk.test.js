const test = require("node:test");
const assert = require("node:assert/strict");
const weather = require("../src/services/weather.service");
const routing = require("../src/services/route.service");
const sampler = require("../src/utils/routeSampler");
const { summarizeRisk } = require("../src/utils/summarizeRisk");

const points = [0, 1, 2].map(latitude => ({ latitude, longitude: 80 }));
const sample = visibility => ({ visibility, observedAt: new Date().toISOString() });

// Only replace external inputs in this isolated test process.
weather.getWeather = async lat => sample([20, null, 5000][lat]);
routing.getRoute = async () => ({ distance: 100, duration: 60, geometry: { coordinates: [] } });
sampler.sampleRoute = () => points;
const { calculateFogRisk } = require("../src/services/fog.service");
const { assessRouteRisk } = require("../src/controllers/fog.controller");
const { analyzeRoute } = require("../src/controllers/route.controller");

for (const [m, level] of [[-1,"UNKNOWN"], [null,"UNKNOWN"], [0,"SEVERE"],
  [49.99,"SEVERE"], [50,"HIGH"], [199.99,"HIGH"], [200,"MEDIUM"],
  [1000,"MEDIUM"], [1001,"LOW"]]) {
  test(String(m) + " metres gives " + level, () => {
    assert.equal(calculateFogRisk(sample(m)).riskLevel, level);
  });
}

for (const levels of [["SEVERE","HIGH"], ["HIGH","UNKNOWN"],
  ["UNKNOWN","MEDIUM"], ["MEDIUM","LOW"]]) {
  test(levels.join(" outranks "), () => {
    const items = levels.map(riskLevel => ({ riskLevel }));
    assert.equal(summarizeRisk(items).riskLevel, levels[0]);
    assert.equal(summarizeRisk(items.reverse()).riskLevel, levels[0]);
  });
}

for (const controller of [assessRouteRisk, analyzeRoute]) {
  test(controller.name + " preserves severe and missing data", async () => {
    const res = { status(code) { assert.equal(code, 200); return this; }, json(body) { return body; } };
    const body = { points, source: points[0], destination: points[2] };
    const { data } = await controller({ body }, res, err => { throw err; });
    const counts = data.summary ?? data;
    assert.equal(data.riskLevel, "SEVERE");
    assert.equal(counts.severeRiskPoints, 1);
    assert.equal(counts.unknownRiskPoints, 1);
    assert.equal(counts.incompleteData, true);
    assert.deepEqual(data.warnings.map(w => w.riskLevel), ["SEVERE", "UNKNOWN"]);
    assert.equal(data.sampledLocations[0].notification.type, "CRITICAL");
  });
}
